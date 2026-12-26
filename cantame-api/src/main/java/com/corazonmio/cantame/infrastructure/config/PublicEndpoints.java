package com.corazonmio.cantame.infrastructure.config;

import static org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher.pathPattern;

import org.springframework.http.HttpMethod;
import org.springframework.security.web.util.matcher.AndRequestMatcher;
import org.springframework.security.web.util.matcher.NegatedRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;

/*
 * Single source of truth for the endpoints that anyone can call without logging in.
 * It is used twice: SecurityConfig opens them, and CookieBearerTokenResolver ignores any token on them,
 * so an expired access cookie of a returning visitor cannot turn a public page into a 401.
 */
@Component
public class PublicEndpoints implements RequestMatcher {

    // "me" belongs to the logged-in owner under any sub-path, even though it looks like a slug
    private static final RequestMatcher NOT_ME = new NegatedRequestMatcher(new OrRequestMatcher(
            pathPattern("/api/v1/serenades/me"),
            pathPattern("/api/v1/serenades/me/**"),
            pathPattern("/api/v1/portraits/me"),
            pathPattern("/api/v1/portraits/me/**")));

    private final RequestMatcher delegate = new AndRequestMatcher(
            NOT_ME,
            new OrRequestMatcher(
                    pathPattern(HttpMethod.GET, "/api/v1/songs/search"),
                    pathPattern(HttpMethod.GET, "/api/v1/songs/*/preview"),
                    pathPattern(HttpMethod.GET, "/api/v1/seasons/current"),
                    pathPattern(HttpMethod.GET, "/api/v1/serenades/*"),
                    pathPattern(HttpMethod.GET, "/api/v1/serenades/*/dedications"),
                    pathPattern(HttpMethod.POST, "/api/v1/serenades/*/dedications"),
                    pathPattern(HttpMethod.GET, "/api/v1/portraits/*"),
                    pathPattern(HttpMethod.POST, "/api/v1/portraits/*/songs")));

    @Override
    public boolean matches(HttpServletRequest request) {
        return delegate.matches(request);
    }
}
