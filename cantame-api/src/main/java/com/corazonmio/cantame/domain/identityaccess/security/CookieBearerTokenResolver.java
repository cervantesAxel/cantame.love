package com.corazonmio.cantame.domain.identityaccess.security;

import java.util.List;

import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.DefaultBearerTokenResolver;
import org.springframework.stereotype.Component;

import com.corazonmio.cantame.domain.identityaccess.cookie.CookieServiceImpl;
import com.corazonmio.cantame.infrastructure.config.PublicEndpoints;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

@Component
public class CookieBearerTokenResolver implements BearerTokenResolver {

    private static final List<String> SKIPPED_PREFIXES = List.of("/api/v1/auth/", "/oauth2/", "/login/oauth2/");

    private final DefaultBearerTokenResolver headerResolver = new DefaultBearerTokenResolver();

    private final PublicEndpoints publicEndpoints;

    public CookieBearerTokenResolver(PublicEndpoints publicEndpoints) {
        this.publicEndpoints = publicEndpoints;
    }

    @Override
    public String resolve(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (SKIPPED_PREFIXES.stream().anyMatch(path::startsWith)) return null;
        // Public endpoints never look at the token: a stale cookie must not produce a 401 there
        if (publicEndpoints.matches(request)) return null;
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (CookieServiceImpl.ACCESS_COOKIE.equals(cookie.getName())
                        && cookie.getValue() != null && !cookie.getValue().isBlank()) return cookie.getValue();
            }
        }
        return headerResolver.resolve(request);
    }
}
