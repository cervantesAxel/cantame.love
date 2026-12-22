package com.corazonmio.cantame.domain.serenata.season;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.corazonmio.cantame.domain.serenata.season.entity.Season;

public interface SeasonRepository extends JpaRepository<Season, UUID> {
    Optional<Season> findFirstByStartsAtLessThanEqualOrderByStartsAtDesc(Instant now);
    Optional<Season> findFirstByStartsAtAfterOrderByStartsAtAsc(Instant now);
}
