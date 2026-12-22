package com.corazonmio.cantame.infrastructure.cli;

import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import java.util.function.Supplier;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.corazonmio.cantame.domain.serenata.season.SeasonService;
import com.corazonmio.cantame.domain.serenata.season.dto.request.CreateSeasonRequest;
import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;
import com.corazonmio.cantame.shared.exception.AppException;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/** What every season script does once it knows the season it wants: create it, once, and report. */
@Slf4j
@Component
@Profile("cli")
@RequiredArgsConstructor
class SeasonCreator {
    private final SeasonService seasonService;
    private final CreateSeasonProperties properties;
    private final Validator validator;

    /**
     * Returns the process exit code: 0 when the season exists afterwards, 1 when it could not be created.
     * The slug is asked first so that running a script again for a season that exists changes nothing,
     * even when its dates would no longer be valid today.
     */
    int create(Supplier<String> slug, Supplier<CreateSeasonRequest> request) {
        try {
            String wanted = slug.get();
            Optional<SeasonResponse> existing = seasonService.findBySlugOrNull(wanted);
            if (existing.isPresent()) {
                log.warn("Season {} already exists (opens at {}), nothing changed", wanted, existing.get().opensAt());
                return 0;
            }

            CreateSeasonRequest toCreate = request.get();
            validate(toCreate);

            SeasonResponse created = seasonService.create(toCreate);
            ZoneId zone = ZoneId.of(properties.zone());
            log.info("Season {} created: starts {}, dedications stop {}, opens {}", created.slug(),
                created.startsAt().atZone(zone), created.receivingEndsAt().atZone(zone), created.opensAt().atZone(zone));
            if (!created.opensAt().isAfter(Instant.now())) {
                log.warn("This season is already open: the next time the API starts it will queue its opening emails");
            }
            // The running API arms the opening timer when it starts. This process is a different one, so it cannot do it.
            log.warn("Restart the API so it arms the opening timer for this season");
            return 0;
        } catch (IllegalArgumentException | AppException e) {
            log.error("Season not created: {}", e.getMessage());
            return 1;
        } catch (RuntimeException e) {
            log.error("Season not created", e);
            return 1;
        }
    }

    private void validate(CreateSeasonRequest request) {
        List<String> problems = validator.validate(request).stream()
            .map((ConstraintViolation<CreateSeasonRequest> v) -> v.getPropertyPath() + " " + v.getMessage())
            .sorted()
            .toList();
        if (!problems.isEmpty()) {
            throw new IllegalArgumentException(String.join("; ", problems));
        }
    }
}
