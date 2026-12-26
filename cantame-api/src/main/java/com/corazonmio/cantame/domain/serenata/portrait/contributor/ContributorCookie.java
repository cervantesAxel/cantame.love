package com.corazonmio.cantame.domain.serenata.portrait.contributor;

import java.time.Duration;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import com.corazonmio.cantame.infrastructure.config.CookieProperties;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class ContributorCookie {
    public static final String NAME = "portrait_device";
    private static final String PATH = "/api/v1/portraits";
    private static final Duration LIFETIME = Duration.ofDays(365);

    private final CookieProperties cookies;

    public void set(HttpServletResponse response, String token) {
        ResponseCookie cookie = ResponseCookie.from(NAME, token)
                .httpOnly(true)
                .secure(cookies.secure())
                .sameSite(cookies.sameSite())
                .path(PATH)
                .maxAge(LIFETIME)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
