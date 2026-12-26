package com.corazonmio.cantame.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.Min;

@Validated
@ConfigurationProperties(prefix = "app.rate-limit")
public record RateLimitProperties(
        @DefaultValue("30") @Min(1) int searchPerMinute,
        @DefaultValue("10") @Min(1) int dedicatePerMinute,
        @DefaultValue("60") @Min(1) int previewPerMinute,
        @DefaultValue("10") @Min(1) int contributePerMinute) {}
