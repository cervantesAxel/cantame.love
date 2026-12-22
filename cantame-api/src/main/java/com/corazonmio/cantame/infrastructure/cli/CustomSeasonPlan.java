package com.corazonmio.cantame.infrastructure.cli;

import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.function.UnaryOperator;

import com.corazonmio.cantame.domain.serenata.season.dto.request.CreateSeasonRequest;

/**
 * A season with the dates the person typed, read from environment variables:
 *
 *   SEASON_OPENS_AT           required  when the serenades open
 *   SEASON_RECEIVING_ENDS_AT  required  when dedications stop arriving
 *   SEASON_STARTS_AT          optional  defaults to now
 *   SEASON_SLUG               optional  defaults to "&lt;name&gt;-&lt;opening date and time&gt;"
 *
 * A date is "2027-01-05T18:30" (read in the configured time zone) or with an offset, "2027-01-05T18:30-06:00".
 * Pure on purpose, so it can be tested without Spring or a database.
 */
final class CustomSeasonPlan {
    static final String SLUG = "SEASON_SLUG";
    static final String STARTS_AT = "SEASON_STARTS_AT";
    static final String RECEIVING_ENDS_AT = "SEASON_RECEIVING_ENDS_AT";
    static final String OPENS_AT = "SEASON_OPENS_AT";

    private static final DateTimeFormatter SLUG_STAMP = DateTimeFormatter.ofPattern("yyyyMMdd-HHmm");

    private CustomSeasonPlan() {}

    static CreateSeasonRequest plan(UnaryOperator<String> environment, CreateSeasonProperties properties, Instant now) {
        List<String> missing = new ArrayList<>();
        String opens = required(environment, OPENS_AT, missing);
        String receivingEnds = required(environment, RECEIVING_ENDS_AT, missing);
        if (!missing.isEmpty()) {
            throw new IllegalArgumentException("Missing environment variables: " + String.join(", ", missing));
        }

        ZoneId zone = zone(properties);
        Instant opensAt = parse(OPENS_AT, opens, zone);
        Instant receivingEndsAt = parse(RECEIVING_ENDS_AT, receivingEnds, zone);
        String startsText = optional(environment, STARTS_AT);
        Instant startsAt = startsText == null ? now.truncatedTo(ChronoUnit.SECONDS) : parse(STARTS_AT, startsText, zone);

        String slugText = optional(environment, SLUG);
        String slug = slugText != null ? slugText : properties.name() + "-" + SLUG_STAMP.format(opensAt.atZone(zone));

        return new CreateSeasonRequest(slug, startsAt, receivingEndsAt, opensAt);
    }

    /** The slug is needed before the rest is checked, to recognise a season that already exists. */
    static String slug(UnaryOperator<String> environment, CreateSeasonProperties properties) {
        String given = optional(environment, SLUG);
        if (given != null) {
            return given;
        }
        String opens = optional(environment, OPENS_AT);
        if (opens == null) {
            throw new IllegalArgumentException("Missing environment variables: " + OPENS_AT + ", " + RECEIVING_ENDS_AT);
        }
        ZoneId zone = zone(properties);
        return properties.name() + "-" + SLUG_STAMP.format(parse(OPENS_AT, opens, zone).atZone(zone));
    }

    static Instant parse(String name, String value, ZoneId zone) {
        String text = value.trim();
        // "2027-01-05 18:30" is easier to type than the ISO form
        if (text.matches("^\\d{4}-\\d{2}-\\d{2} \\d.*")) {
            text = text.replaceFirst(" ", "T");
        }
        try {
            return OffsetDateTime.parse(text).toInstant();
        } catch (DateTimeParseException notOffset) {
            try {
                return LocalDateTime.parse(text).atZone(zone).toInstant();
            } catch (DateTimeParseException notLocal) {
                throw new IllegalArgumentException(name + " must be a date and time like 2027-01-05T18:30 (read in " + zone
                    + ") or with an offset like 2027-01-05T18:30-06:00 (got \"" + value + "\")");
            }
        }
    }

    private static String required(UnaryOperator<String> environment, String name, List<String> missing) {
        String value = optional(environment, name);
        if (value == null) {
            missing.add(name);
        }
        return value;
    }

    private static String optional(UnaryOperator<String> environment, String name) {
        String value = environment.apply(name);
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static ZoneId zone(CreateSeasonProperties properties) {
        try {
            return ZoneId.of(properties.zone());
        } catch (DateTimeException e) {
            throw new IllegalArgumentException("zone \"" + properties.zone() + "\" is not a time zone, e.g. America/Mexico_City");
        }
    }
}
