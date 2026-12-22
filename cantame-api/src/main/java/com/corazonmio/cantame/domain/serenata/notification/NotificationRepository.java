package com.corazonmio.cantame.domain.serenata.notification;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.corazonmio.cantame.domain.serenata.notification.entity.Notification;

/*
 * The notifications table doubles as the work queue, so there is no separate broker.
 * A notification is "claimable" when it is PENDING, has attempts left, belongs to an ACTIVE user and its last
 * attempt is older than the backoff. enqueueForSeason, claimBatch and nextClaimableAt must share that definition.
 */
public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    /*
     * Creates one PENDING notification per serenade of an already opened season, for ACTIVE owners only.
     * Safe to run any number of times (and from several instances): uq_notifications_serenade_type makes it a no-op
     * for serenades that already have one. Returns how many were created.
     */
    @Modifying
    @Transactional
    @Query(nativeQuery = true, value = """
            INSERT INTO notifications (notification_id, user_id, serenade_id, notification_type, notification_status)
            SELECT gen_random_uuid(), s.user_id, s.serenade_id, :type, 'PENDING'
            FROM serenades s
            JOIN seasons se ON se.season_id = s.season_id
            JOIN users u ON u.user_id = s.user_id
            WHERE s.season_id = :seasonId
              AND se.opens_at <= now()
              AND u.status = 'ACTIVE'
            ON CONFLICT (serenade_id, notification_type) DO NOTHING
            """)
    int enqueueForSeason(@Param("seasonId") UUID seasonId, @Param("type") String type);

    /*
     * Takes up to :limit claimable notifications and counts the attempt in the same statement, so the claim is
     * committed before any email is sent. SKIP LOCKED lets two instances take different rows, and a row that
     * was claimed is not claimable again until the backoff passes, even if the process dies mid-send.
     */
    @Transactional
    @Query(nativeQuery = true, value = """
            UPDATE notifications
            SET attempts = attempts + 1, last_attempt_at = now()
            WHERE notification_id IN (
                SELECT n.notification_id
                FROM notifications n
                JOIN users u ON u.user_id = n.user_id
                WHERE n.notification_status = 'PENDING'
                  AND n.attempts < :maxAttempts
                  AND u.status = 'ACTIVE'
                  AND (n.last_attempt_at IS NULL OR n.last_attempt_at <= :retryBefore)
                ORDER BY n.created_at, n.notification_id
                LIMIT :limit
                FOR UPDATE OF n SKIP LOCKED
            )
            RETURNING notification_id
            """)
    List<UUID> claimBatch(@Param("maxAttempts") int maxAttempts,
                          @Param("retryBefore") Instant retryBefore,
                          @Param("limit") int limit);

    @EntityGraph(attributePaths = { "user", "serenade" })
    List<Notification> findAllByNotificationIdIn(Collection<UUID> ids);

    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.notificationStatus = com.corazonmio.cantame.domain.serenata.notification.enums.NotificationStatus.SENT, "
            + "n.sentAt = :now, n.lastAttemptError = null WHERE n.notificationId = :id")
    int markSent(@Param("id") UUID id, @Param("now") Instant now);

    /* Stores the error and turns the notification FAILED when the attempt just made was the last one allowed */
    @Modifying
    @Transactional
    @Query(nativeQuery = true, value = """
            UPDATE notifications
            SET last_attempt_error = :error,
                notification_status = CASE WHEN attempts >= :maxAttempts THEN 'FAILED' ELSE notification_status END
            WHERE notification_id = :id
            """)
    int recordFailure(@Param("id") UUID id, @Param("error") String error, @Param("maxAttempts") int maxAttempts);

    /* A process that died during its last allowed attempt leaves the row PENDING with no attempts left */
    @Modifying
    @Transactional
    @Query(nativeQuery = true, value = """
            UPDATE notifications
            SET notification_status = 'FAILED',
                last_attempt_error = COALESCE(last_attempt_error, 'Interrupted before the delivery finished')
            WHERE notification_status = 'PENDING' AND attempts >= :maxAttempts AND last_attempt_at <= :retryBefore
            """)
    int failExhausted(@Param("maxAttempts") int maxAttempts, @Param("retryBefore") Instant retryBefore);

    /*
     * When the next claimable notification becomes claimable: in the past or now if one already is, empty when
     * there is nothing left to send. This is what lets the sender sleep instead of polling.
     */
    @Query(nativeQuery = true, value = """
            SELECT MIN(COALESCE(n.last_attempt_at + make_interval(secs => :backoffSeconds), n.created_at))
            FROM notifications n
            JOIN users u ON u.user_id = n.user_id
            WHERE n.notification_status = 'PENDING'
              AND n.attempts < :maxAttempts
              AND u.status = 'ACTIVE'
            """)
    Optional<Instant> nextClaimableAt(@Param("maxAttempts") int maxAttempts,
                                      @Param("backoffSeconds") double backoffSeconds);
}
