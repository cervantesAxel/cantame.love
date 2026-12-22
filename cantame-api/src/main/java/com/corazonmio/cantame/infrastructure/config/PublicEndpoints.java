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

    private final RequestMatcher delegate = new OrRequestMatcher(
            pathPattern(HttpMethod.GET, "/api/v1/seasons/current"),
            new AndRequestMatcher(
                    pathPattern(HttpMethod.GET, "/api/v1/serenades/*"),
                    new NegatedRequestMatcher(pathPattern("/api/v1/serenades/me"))),
            pathPattern(HttpMethod.GET, "/api/v1/serenades/*/dedications"),
            pathPattern(HttpMethod.POST, "/api/v1/serenades/*/dedications"));

    @Override
    public boolean matches(HttpServletRequest request) {
        return delegate.matches(request);
    }
}
