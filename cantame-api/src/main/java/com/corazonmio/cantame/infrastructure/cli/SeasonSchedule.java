package com.corazonmio.cantame.infrastructure.cli;

import java.time.DateTimeException;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.MonthDay;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;

import com.corazonmio.cantame.domain.serenata.season.dto.request.CreateSeasonRequest;

/**
 * The rule for the dates of a season: it starts right now and opens on the next occurrence of the configured
 * day and time. Pure on purpose, so it can be tested without Spring or a database.
 */
final class SeasonSchedule {
    private SeasonSchedule() {}

    /** The instant the season opens: the next occurrence of the configured day and time strictly after now. */
    static ZonedDateTime opening(CreateSeasonProperties properties, Instant now) {
        ZoneId zone = zone(properties);
        LocalTime time = time(properties);
        int year = now.atZone(zone).getYear();

        ZonedDateTime opens = openingIn(year, properties, time, zone);
        // At the exact opening instant the season is already open, so the next one is a year away
        return opens.toInstant().isAfter(now) ? opens : openingIn(year + 1, properties, time, zone);
    }

    static String slug(CreateSeasonProperties properties, Instant now) {
        return properties.name() + "-" + opening(properties, now).getYear();
    }

    static CreateSeasonRequest plan(CreateSeasonProperties properties, Instant now) {
        ZonedDateTime opens = opening(properties, now);
        Duration before = properties.receivingClosesBeforeOpening();
        if (before.isNegative()) {
            throw new IllegalArgumentException("receiving-closes-before-opening cannot be negative");
        }

        Instant startsAt = now.truncatedTo(ChronoUnit.SECONDS);
        Instant receivingEndsAt = opens.toInstant().minus(before);
        if (!startsAt.isBefore(receivingEndsAt)) {
            throw new IllegalArgumentException(
                "The season opens on " + opens.toLocalDateTime() + " (" + opens.getZone() + ") and dedications must stop "
                + before + " before, which is already in the past. Lower app.cli.season.receiving-closes-before-opening.");
        }
        return new CreateSeasonRequest(slug(properties, now), startsAt, receivingEndsAt, opens.toInstant());
    }

    private static ZonedDateTime openingIn(int year, CreateSeasonProperties properties, LocalTime time, ZoneId zone) {
        try {
            // A 29th of February in a year that has none falls on the 28th
            return MonthDay.of(properties.opensMonth(), properties.opensDay()).atYear(year).atTime(time).atZone(zone);
        } catch (DateTimeException e) {
            throw new IllegalArgumentException(
                "opens-month " + properties.opensMonth() + " and opens-day " + properties.opensDay() + " are not a real date");
        }
    }

    private static ZoneId zone(CreateSeasonProperties properties) {
        try {
            return ZoneId.of(properties.zone());
        } catch (DateTimeException e) {
            throw new IllegalArgumentException("zone \"" + properties.zone() + "\" is not a time zone, e.g. America/Mexico_City");
        }
    }

    private static LocalTime time(CreateSeasonProperties properties) {
        try {
            return LocalTime.parse(properties.opensTime());
        } catch (DateTimeException e) {
            throw new IllegalArgumentException("opens-time \"" + properties.opensTime() + "\" must be HH:mm");
        }
    }
}
