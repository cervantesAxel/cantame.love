package com.corazonmio.cantame.domain.serenata.dedication;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.corazonmio.cantame.domain.serenata.dedication.entity.Dedication;
import com.corazonmio.cantame.domain.serenata.dedication.enums.DedicationStatus;

public interface DedicationRepository extends JpaRepository<Dedication, UUID> {

    @EntityGraph(attributePaths = { "serenade", "serenade.user" })
    Optional<Dedication> findByDedicationId(UUID dedicationId);

    /* Cursor pagination: oldest first, with the id as tie-breaker so equal timestamps are never repeated or skipped */
    @Query("""
            select d from Dedication d
            where d.serenade.serenadeId = :serenadeId
              and d.dedicationStatus = :status
            order by d.createdAt asc, d.dedicationId asc
            """)
    List<Dedication> findFirstPage(@Param("serenadeId") UUID serenadeId,
            @Param("status") DedicationStatus status,
            Pageable window);

    /* Owner view: every status, same ordering */
    @Query("""
            select d from Dedication d
            where d.serenade.serenadeId = :serenadeId
            order by d.createdAt asc, d.dedicationId asc
            """)
    List<Dedication> findAllFirstPage(@Param("serenadeId") UUID serenadeId, Pageable window);

    @Query("""
            select d from Dedication d
            where d.serenade.serenadeId = :serenadeId
              and (d.createdAt > :at or (d.createdAt = :at and d.dedicationId > :id))
            order by d.createdAt asc, d.dedicationId asc
            """)
    List<Dedication> findAllPageAfter(@Param("serenadeId") UUID serenadeId,
            @Param("at") Instant at,
            @Param("id") UUID id,
            Pageable window);

    @Query("""
            select d from Dedication d
            where d.serenade.serenadeId = :serenadeId
              and d.dedicationStatus = :status
              and (d.createdAt > :at or (d.createdAt = :at and d.dedicationId > :id))
            order by d.createdAt asc, d.dedicationId asc
            """)
    List<Dedication> findPageAfter(@Param("serenadeId") UUID serenadeId,
            @Param("status") DedicationStatus status,
            @Param("at") Instant at,
            @Param("id") UUID id,
            Pageable window);
}
