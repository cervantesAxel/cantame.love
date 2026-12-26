package com.corazonmio.cantame.infrastructure.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

class PublicEndpointsTest {

    private final PublicEndpoints endpoints = new PublicEndpoints();

    private boolean isPublic(String method, String path) {
        return endpoints.matches(new MockHttpServletRequest(method, path));
    }

    @Test
    void visitorsReadAndContributeToAPortraitWithoutLoggingIn() {
        assertThat(isPublic("GET", "/api/v1/portraits/ana-abc123")).isTrue();
        assertThat(isPublic("POST", "/api/v1/portraits/ana-abc123/songs")).isTrue();
    }

    @Test
    void everythingOfTheOwnerNeedsLogin() {
        assertThat(isPublic("POST", "/api/v1/portraits")).isFalse();
        assertThat(isPublic("GET", "/api/v1/portraits/me")).isFalse();
        assertThat(isPublic("GET", "/api/v1/portraits/me/ana-abc123")).isFalse();
        assertThat(isPublic("POST", "/api/v1/portraits/me/songs")).isFalse();
        assertThat(isPublic("POST", "/api/v1/portraits/me/ana-abc123/songs")).isFalse();
        assertThat(isPublic("DELETE", "/api/v1/portraits/me/ana-abc123/songs/1")).isFalse();
        assertThat(isPublic("PATCH", "/api/v1/portraits/me/ana-abc123/visibility")).isFalse();
        assertThat(isPublic("POST", "/api/v1/portraits/me/ana-abc123/archive")).isFalse();
    }

    @Test
    void aVisitorCannotChangeAPortraitThroughThePublicPaths() {
        assertThat(isPublic("PATCH", "/api/v1/portraits/ana-abc123")).isFalse();
        assertThat(isPublic("DELETE", "/api/v1/portraits/ana-abc123")).isFalse();
        assertThat(isPublic("POST", "/api/v1/portraits/ana-abc123/archive")).isFalse();
    }

    @Test
    void theSerenadeRoutesStayAsTheyWere() {
        assertThat(isPublic("GET", "/api/v1/serenades/ana-abc123")).isTrue();
        assertThat(isPublic("GET", "/api/v1/serenades/me")).isFalse();
    }
}
