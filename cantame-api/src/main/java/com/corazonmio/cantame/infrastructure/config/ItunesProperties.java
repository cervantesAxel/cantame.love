package com.corazonmio.cantame.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Validated
@ConfigurationProperties(prefix = "app.itunes")
public record ItunesProperties(
        @DefaultValue("https://itunes.apple.com") @NotBlank String baseUrl,
        @DefaultValue("MX") @Pattern(regexp = "^[A-Za-z]{2}$") String country,
        @DefaultValue("10") @Min(1) @Max(25) int searchLimit) {
}
