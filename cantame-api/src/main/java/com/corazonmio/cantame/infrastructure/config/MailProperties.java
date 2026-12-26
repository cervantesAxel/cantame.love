package com.corazonmio.cantame.infrastructure.config;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.Min;

/*
 * Delivery settings. The SMTP connection itself (spring.mail.host, port, username, password) is configured
 * through Spring's own properties in config/application.properties; this record only holds what the app decides.
 * With enabled=false nothing is sent and notifications stay PENDING.
 */
@Validated
@ConfigurationProperties(prefix = "app.mail")
public record MailProperties(
        @DefaultValue("false") boolean enabled,
        String from,
        @DefaultValue("25") @Min(1) int batchSize,
        @DefaultValue("600ms") Duration sendSpacing,
        @DefaultValue("3") @Min(1) int maxAttempts,
        @DefaultValue("5m") Duration retryBackoff,
        @DefaultValue("7d") Duration catchUpWindow,
        /* How long the first song of a burst waits before its email goes out, so the songs that follow join it */
        @DefaultValue("15m") Duration portraitSongDelay) {

    public MailProperties {
        if (enabled && (from == null || from.isBlank())) {
            throw new IllegalArgumentException("app.mail.from is required when app.mail.enabled=true");
        }
    }
}
