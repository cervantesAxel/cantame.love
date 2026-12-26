package com.corazonmio.cantame.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Validated
@ConfigurationProperties(prefix = "app.frontend")
public record FrontendProperties(
        @NotBlank String baseUrl,
        @DefaultValue("/") String successPath,
        @DefaultValue("/signup") String signupPath,
        @DefaultValue("/login") String errorPath,
        @DefaultValue("/serenata/{slug}") @Pattern(regexp = ".*\\{slug}.*") String serenadePath,
        @DefaultValue("/retrato/{slug}") @Pattern(regexp = ".*\\{slug}.*") String portraitPath,
        @DefaultValue("/mariachi/{slug}") @Pattern(regexp = ".*\\{slug}.*") String portraitOwnerPath) {

    public String serenadeUrl(String slug) {
        return baseUrl + serenadePath.replace("{slug}", slug);
    }

    public String portraitUrl(String slug) {
        return baseUrl + portraitPath.replace("{slug}", slug);
    }

    /* The page where the owner builds the portrait (the public one is portraitUrl) */
    public String portraitOwnerUrl(String slug) {
        return baseUrl + portraitOwnerPath.replace("{slug}", slug);
    }

    /* Public file of the front end (emails need absolute URLs for their images) */
    public String assetUrl(String path) {
        return baseUrl + path;
    }
}
