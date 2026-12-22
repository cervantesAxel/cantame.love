package com.corazonmio.cantame.infrastructure.cli;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.serenata.season.dto.request.CreateSeasonRequest;

class SeasonScheduleTest {
    // 14 February 00:00 in Mexico City (UTC-6, no daylight saving) is 06:00 UTC
    private static final CreateSeasonProperties DEFAULTS =
        new CreateSeasonProperties("san-valentin", 2, 14, "00:00", "America/Mexico_City", Duration.ofHours(24));

    private static Instant at(String iso) {
        return Instant.parse(iso);
    }

    @Test
    void startsNowAndOpensOnTheNextFourteenthOfFebruary() {
        Instant now = at("2026-12-22T15:30:45.123Z");

        CreateSeasonRequest request = SeasonSchedule.plan(DEFAULTS, now);

        assertEquals("san-valentin-2027", request.slug());
        assertEquals(at("2026-12-22T15:30:45Z"), request.startsAt());
        assertEquals(at("2027-02-13T06:00:00Z"), request.receivingEndsAt());
        assertEquals(at("2027-02-14T06:00:00Z"), request.opensAt());
    }

    @Test
    void inJanuaryTheNextFourteenthIsStillThisYears() {
        assertEquals("san-valentin-2027", SeasonSchedule.plan(DEFAULTS, at("2027-01-03T12:00:00Z")).slug());
    }

    @Test
    void onceOpenedTheNextSeasonIsNextYears() {
        assertEquals("san-valentin-2028", SeasonSchedule.plan(DEFAULTS, at("2027-02-14T06:00:01Z")).slug());
    }

    @Test
    void atTheExactOpeningInstantTheSeasonIsAlreadyOpen() {
        assertEquals("san-valentin-2028", SeasonSchedule.slug(DEFAULTS, at("2027-02-14T06:00:00Z")));
    }

    @Test
    void justBeforeTheOpeningItStillTargetsThatOpening() {
        assertEquals("san-valentin-2027", SeasonSchedule.slug(DEFAULTS, at("2027-02-14T05:59:59Z")));
    }

    @Test
    void theDayIsReadInTheConfiguredZoneNotInUtc() {
        // 03:00 UTC on the 14th is still the 13th in Mexico City: the opening of that year has not happened
        assertEquals("san-valentin-2027", SeasonSchedule.slug(DEFAULTS, at("2027-02-14T03:00:00Z")));
    }

    @Test
    void refusesWhenTheDedicationWindowWouldAlreadyBeClosed() {
        // 20 hours before the opening, with dedications stopping 24 hours before
        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
            () -> SeasonSchedule.plan(DEFAULTS, at("2027-02-13T10:00:00Z")));

        assertTrue(error.getMessage().contains("receiving-closes-before-opening"), error.getMessage());
    }

    @Test
    void aShorterWindowMakesThatSameMomentValid() {
        CreateSeasonProperties shorter =
            new CreateSeasonProperties("san-valentin", 2, 14, "00:00", "America/Mexico_City", Duration.ofHours(2));

        CreateSeasonRequest request = SeasonSchedule.plan(shorter, at("2027-02-13T10:00:00Z"));

        assertEquals(at("2027-02-14T04:00:00Z"), request.receivingEndsAt());
    }

    @Test
    void rejectsADateThatDoesNotExist() {
        CreateSeasonProperties thirtiethOfFebruary =
            new CreateSeasonProperties("x", 2, 30, "00:00", "America/Mexico_City", Duration.ofHours(24));

        assertThrows(IllegalArgumentException.class, () -> SeasonSchedule.plan(thirtiethOfFebruary, at("2026-12-22T00:00:00Z")));
    }

    @Test
    void rejectsAnUnknownZoneAndABadTimeWithAMessageThatNamesThem() {
        CreateSeasonProperties badZone = new CreateSeasonProperties("x", 2, 14, "00:00", "Mexico/Nowhere", Duration.ofHours(24));
        CreateSeasonProperties badTime = new CreateSeasonProperties("x", 2, 14, "25:99", "America/Mexico_City", Duration.ofHours(24));

        assertTrue(assertThrows(IllegalArgumentException.class, () -> SeasonSchedule.plan(badZone, at("2026-12-22T00:00:00Z")))
            .getMessage().contains("Mexico/Nowhere"));
        assertTrue(assertThrows(IllegalArgumentException.class, () -> SeasonSchedule.plan(badTime, at("2026-12-22T00:00:00Z")))
            .getMessage().contains("25:99"));
    }

    @Test
    void rejectsANegativeWindow() {
        CreateSeasonProperties negative =
            new CreateSeasonProperties("x", 2, 14, "00:00", "America/Mexico_City", Duration.ofHours(-1));

        assertThrows(IllegalArgumentException.class, () -> SeasonSchedule.plan(negative, at("2026-12-22T00:00:00Z")));
    }
}
