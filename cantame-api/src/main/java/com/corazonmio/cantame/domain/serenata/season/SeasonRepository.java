package com.corazonmio.cantame.domain.serenata.season;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.corazonmio.cantame.domain.serenata.season.entity.Season;

public interface SeasonRepository extends JpaRepository<Season, UUID> {
    Optional<Season> findBySlug(String slug);

    Optional<Season> findFirstByStartsAtLessThanEqualOrderByStartsAtDesc(Instant now);
    Optional<Season> findFirstByStartsAtAfterOrderByStartsAtAsc(Instant now);
    Optional<Season> findFirstByOpensAtLessThanEqualOrderByOpensAtDesc(Instant now);
    Optional<Season> findFirstByOpensAtAfterOrderByOpensAtAsc(Instant now);
}
