package com.corazonmio.cantame.infrastructure.cli;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.serenata.season.dto.request.CreateSeasonRequest;

class CustomSeasonPlanTest {
    private static final CreateSeasonProperties PROPERTIES =
        new CreateSeasonProperties("san-valentin", 2, 14, "00:00", "America/Mexico_City", Duration.ofHours(24));
    private static final Instant NOW = Instant.parse("2027-01-05T10:15:30.900Z");

    private static CreateSeasonRequest plan(Map<String, String> environment) {
        return CustomSeasonPlan.plan(environment::get, PROPERTIES, NOW);
    }

    @Test
    void aDateWithoutOffsetIsReadInTheConfiguredZone() {
        CreateSeasonRequest request = plan(Map.of(
            "SEASON_OPENS_AT", "2027-01-05T18:30", "SEASON_RECEIVING_ENDS_AT", "2027-01-05T18:00"));

        // Mexico City is UTC-6 in January
        assertEquals(Instant.parse("2027-01-06T00:30:00Z"), request.opensAt());
        assertEquals(Instant.parse("2027-01-06T00:00:00Z"), request.receivingEndsAt());
    }

    @Test
    void aSpaceInsteadOfTheTIsAccepted() {
        CreateSeasonRequest request = plan(Map.of(
            "SEASON_OPENS_AT", "2027-01-05 18:30", "SEASON_RECEIVING_ENDS_AT", "2027-01-05 18:00"));

        assertEquals(Instant.parse("2027-01-06T00:30:00Z"), request.opensAt());
    }

    @Test
    void anOffsetOrZWinsOverTheConfiguredZone() {
        CreateSeasonRequest request = plan(Map.of(
            "SEASON_OPENS_AT", "2027-01-05T18:30:00+01:00", "SEASON_RECEIVING_ENDS_AT", "2027-01-05T17:00:00Z"));

        assertEquals(Instant.parse("2027-01-05T17:30:00Z"), request.opensAt());
        assertEquals(Instant.parse("2027-01-05T17:00:00Z"), request.receivingEndsAt());
    }

    @Test
    void startsNowAndGetsASlugFromTheOpeningWhenNotGiven() {
        CreateSeasonRequest request = plan(Map.of(
            "SEASON_OPENS_AT", "2027-01-05T18:30", "SEASON_RECEIVING_ENDS_AT", "2027-01-05T18:00"));

        assertEquals(Instant.parse("2027-01-05T10:15:30Z"), request.startsAt());
        assertEquals("san-valentin-20270105-1830", request.slug());
    }

    @Test
    void takesTheStartAndTheSlugWhenGiven() {
        CreateSeasonRequest request = plan(Map.of(
            "SEASON_OPENS_AT", "2027-01-05T18:30", "SEASON_RECEIVING_ENDS_AT", "2027-01-05T18:00",
            "SEASON_STARTS_AT", "2027-01-04T09:00", "SEASON_SLUG", "prueba-corta"));

        assertEquals(Instant.parse("2027-01-04T15:00:00Z"), request.startsAt());
        assertEquals("prueba-corta", request.slug());
    }

    @Test
    void blankValuesCountAsMissingAndTheMessageNamesEveryOne() {
        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
            () -> plan(Map.of("SEASON_OPENS_AT", "  ")));

        assertTrue(error.getMessage().contains("SEASON_OPENS_AT"), error.getMessage());
        assertTrue(error.getMessage().contains("SEASON_RECEIVING_ENDS_AT"), error.getMessage());
    }

    @Test
    void aBadDateNamesTheVariableAndTheValue() {
        IllegalArgumentException error = assertThrows(IllegalArgumentException.class, () -> plan(Map.of(
            "SEASON_OPENS_AT", "5 de enero 6:30pm", "SEASON_RECEIVING_ENDS_AT", "2027-01-05T18:00")));

        assertTrue(error.getMessage().contains("SEASON_OPENS_AT"), error.getMessage());
        assertTrue(error.getMessage().contains("5 de enero 6:30pm"), error.getMessage());
    }

    @Test
    void theSlugAloneNeedsOnlyTheOpeningOrAnExplicitSlug() {
        assertEquals("prueba", CustomSeasonPlan.slug(Map.of("SEASON_SLUG", "prueba")::get, PROPERTIES));
        assertEquals("san-valentin-20270105-1830",
            CustomSeasonPlan.slug(Map.of("SEASON_OPENS_AT", "2027-01-05T18:30")::get, PROPERTIES));
        assertThrows(IllegalArgumentException.class, () -> CustomSeasonPlan.slug(Map.<String, String>of()::get, PROPERTIES));
    }
}
