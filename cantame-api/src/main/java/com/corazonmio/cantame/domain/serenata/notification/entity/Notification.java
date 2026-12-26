package com.corazonmio.cantame.domain.serenata.notification.entity;

import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.serenata.notification.enums.NotificationStatus;
import com.corazonmio.cantame.domain.serenata.notification.enums.NotificationType;
import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "notifications")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Notification {
    @GeneratedValue(strategy = GenerationType.UUID)
    @Id
    @Column(name = "notification_id", nullable = false, updatable = false)
    private UUID notificationId;

    @Column(nullable = false, name = "notification_type")
    @Enumerated(EnumType.STRING)
    private NotificationType notificationType;

    @Column(nullable = false, name = "notification_status")
    @Enumerated(EnumType.STRING)
    private NotificationStatus notificationStatus = NotificationStatus.PENDING;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "sent_at", nullable = true)
    private Instant sentAt;

    @Column(name = "attempts", nullable = false)
    private Integer attempts = 0;

    @Column(name = "last_attempt_at", nullable = true)
    private Instant lastAttemptAt;

    @Column(name = "last_attempt_error", nullable = true)
    private String lastAttemptError;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /* What the notification is about: a serenade or a portrait, depending on the type (ck_notifications_subject) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "serenade_id")
    private Serenade serenade;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "portrait_id")
    private Portrait portrait;

    /* Not before this moment: how a notification waits (a few minutes to gather what happens meanwhile). Filled by the database. */
    @Column(name = "available_at", nullable = false, insertable = false, updatable = false)
    private Instant availableAt;
}
