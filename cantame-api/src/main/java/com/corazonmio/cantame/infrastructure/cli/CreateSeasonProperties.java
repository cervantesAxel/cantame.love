package com.corazonmio.cantame.infrastructure.cli;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * What scripts/create-season.sh creates. Change the values in application-cli.properties (or with
 * APP_CLI_SEASON_* environment variables): the season always starts when the script runs and ends opening on
 * the next occurrence of the given day.
 */
@Validated
@ConfigurationProperties(prefix = "app.cli.season")
public record CreateSeasonProperties(
    /* Season slug is "<name>-<year of the opening>", e.g. san-valentin-2027 */
    @DefaultValue("san-valentin")
    @NotBlank @Size(max = 50)
    @Pattern(regexp = "^[a-z0-9]+(-[a-z0-9]+)*$", message = "must be lowercase words separated by hyphens")
    String name,

    @DefaultValue("2") @Min(1) @Max(12) int opensMonth,

    @DefaultValue("14") @Min(1) @Max(31) int opensDay,

    /* Local time of the opening, HH:mm */
    @DefaultValue("00:00")
    @NotBlank @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "must be HH:mm")
    String opensTime,

    /* Time zone the opening day and time are read in */
    @DefaultValue("America/Mexico_City") @NotBlank String zone,

    /* How long before the opening dedications stop arriving: the "se está cocinando" window */
    @DefaultValue("24h") @NotNull Duration receivingClosesBeforeOpening
) {}
