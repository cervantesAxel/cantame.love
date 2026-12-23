package com.corazonmio.cantame.domain.serenata.serenade;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;
import com.corazonmio.cantame.domain.serenata.serenade.record.SerenadeCover;
import com.corazonmio.cantame.domain.serenata.serenade.record.SerenadeDedicationCount;

public interface SerenadeRepository extends JpaRepository<Serenade, UUID> {

    @EntityGraph(attributePaths = { "user", "season" })
    Optional<Serenade> findBySlug(String slug);

    @EntityGraph(attributePaths = { "user", "season" })
    Optional<Serenade> findByUser_UserIdAndSeason_SeasonId(UUID userId, UUID seasonId);

    @EntityGraph(attributePaths = { "user", "season" })
    Optional<Serenade> findFirstByUser_UserIdOrderByCreatedAtDesc(UUID userId);

    @EntityGraph(attributePaths = { "user", "season" })
    Page<Serenade> findByUser_UserId(UUID userId, Pageable pageable);

    boolean existsByUser_UserIdAndSeason_SeasonId(UUID userId, UUID seasonId);

    boolean existsBySlug(String slug);

    /* JPQL by entity name, so this package does not depend on the dedication one */
    @Query("select count(d) from Dedication d where d.serenade.serenadeId = :serenadeId")
    long countDedications(@Param("serenadeId") UUID serenadeId);

    /* Serenades without dedications are not in the result */
    @Query("""
            select new com.corazonmio.cantame.domain.serenata.serenade.record.SerenadeDedicationCount(
                d.serenade.serenadeId, count(d))
            from Dedication d
            where d.serenade.serenadeId in :serenadeIds
            group by d.serenade.serenadeId
            """)
    List<SerenadeDedicationCount> countDedications(@Param("serenadeIds") Collection<UUID> serenadeIds);

    /*
     * The first covers of each serenade, in the order they arrived, at most `perSerenade` for each one. Native because
     * "the first N of each group" needs a window function. Dedications without a picture are skipped.
     */
    @Query(value = """
            select ranked.serenade_id as "serenadeId", ranked.song_thumbnail_url as "thumbnailUrl"
            from (
                select d.serenade_id, d.song_thumbnail_url,
                       row_number() over (partition by d.serenade_id order by d.created_at asc, d.dedication_id asc) as position
                from dedications d
                where d.serenade_id in (:serenadeIds)
                  and d.song_thumbnail_url is not null
            ) ranked
            where ranked.position <= :perSerenade
            order by ranked.serenade_id, ranked.position
            """, nativeQuery = true)
    List<SerenadeCover> findCovers(@Param("serenadeIds") Collection<UUID> serenadeIds,
            @Param("perSerenade") int perSerenade);
}
