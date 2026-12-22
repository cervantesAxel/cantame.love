package com.corazonmio.cantame.infrastructure.cli;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import com.corazonmio.cantame.domain.serenata.season.SeasonService;
import com.corazonmio.cantame.domain.serenata.season.dto.request.CreateSeasonRequest;
import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;
import com.corazonmio.cantame.shared.exception.AppException;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Creates a season from the command line, like create-admin does in the RTLS. Not part of the running API:
 * it boots the application without a web server, does its work and exits.
 *
 * Reads SEASON_SLUG, SEASON_STARTS_AT, SEASON_RECEIVING_ENDS_AT and SEASON_OPENS_AT from the environment.
 * Dates are ISO-8601 with an offset, e.g. 2027-02-14T00:00:00-06:00.
 * Running it twice with the same slug changes nothing.
 *
 * Use scripts/create-season.sh.
 */
@Slf4j
@Component
@Profile("cli")
@ConditionalOnProperty(name = "app.cli.command", havingValue = "create-season")
@RequiredArgsConstructor
public class CreateSeasonCommand implements ApplicationRunner {
    private static final String SLUG = "SEASON_SLUG";
    private static final String STARTS_AT = "SEASON_STARTS_AT";
    private static final String RECEIVING_ENDS_AT = "SEASON_RECEIVING_ENDS_AT";
    private static final String OPENS_AT = "SEASON_OPENS_AT";

    private final SeasonService seasonService;
    private final Validator validator;
    private final Environment environment;
    private final ConfigurableApplicationContext context;

    @Override
    public void run(ApplicationArguments args) {
        int exitCode = execute();
        // The scheduler threads of the application are not daemons: without this the JVM would never end
        System.exit(SpringApplication.exit(context, () -> exitCode));
    }

    /** Returns the process exit code: 0 when the season exists afterwards, 1 when it could not be created. */
    int execute() {
        try {
            List<String> missing = new ArrayList<>();
            String slug = read(SLUG, missing);
            String startsAt = read(STARTS_AT, missing);
            String receivingEndsAt = read(RECEIVING_ENDS_AT, missing);
            String opensAt = read(OPENS_AT, missing);
            if (!missing.isEmpty()) {
                throw new IllegalArgumentException("Missing environment variables: " + String.join(", ", missing));
            }

            Optional<SeasonResponse> existing = seasonService.findBySlugOrNull(slug);
            if (existing.isPresent()) {
                log.warn("Season {} already exists (opens at {}), nothing changed", slug, existing.get().opensAt());
                return 0;
            }

            CreateSeasonRequest request = new CreateSeasonRequest(
                slug, parse(STARTS_AT, startsAt), parse(RECEIVING_ENDS_AT, receivingEndsAt), parse(OPENS_AT, opensAt));
            validate(request);

            SeasonResponse created = seasonService.create(request);
            log.info("Season {} created: starts {}, receiving ends {}, opens {}",
                created.slug(), created.startsAt(), created.receivingEndsAt(), created.opensAt());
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

    private String read(String name, List<String> missing) {
        String value = environment.getProperty(name);
        if (value == null || value.isBlank()) {
            missing.add(name);
            return null;
        }
        return value.trim();
    }

    private static Instant parse(String name, String value) {
        try {
            return OffsetDateTime.parse(value).toInstant();
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException(
                name + " must be an ISO-8601 date-time with an offset, e.g. 2027-02-14T00:00:00-06:00 (got \"" + value + "\")");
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
