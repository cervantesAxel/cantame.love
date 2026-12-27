package com.corazonmio.cantame.domain.portrait.portrait;

import java.util.Collection;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitStatus;

import jakarta.persistence.LockModeType;

public interface PortraitRepository extends JpaRepository<Portrait, UUID> {

    Optional<Portrait> findBySlug(String slug);

    boolean existsBySlug(String slug);

    long countByUser_UserIdAndPortraitStatusIn(UUID userId, Collection<PortraitStatus> statuses);

    Page<Portrait> findByUser_UserId(UUID userId, Pageable pageable);

    /*
     * Archiving takes the row for itself: whoever sends a song at the same time waits here (the database trigger
     * asks for a shared lock on this row) and then finds the portrait archived, so a song is either part of the
     * frozen look or refused, never accepted and forgotten.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Portrait p where p.slug = :slug")
    Optional<Portrait> findBySlugForUpdate(@Param("slug") String slug);
}
