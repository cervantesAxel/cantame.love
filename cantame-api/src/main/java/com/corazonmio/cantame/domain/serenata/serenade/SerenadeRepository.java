package com.corazonmio.cantame.domain.serenata.serenade;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;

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
}
