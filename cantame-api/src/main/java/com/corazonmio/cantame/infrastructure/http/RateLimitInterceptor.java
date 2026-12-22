package com.corazonmio.cantame.infrastructure.http;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import com.corazonmio.cantame.shared.exception.TooManyRequestsException;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class RateLimitInterceptor implements HandlerInterceptor {
    private final HttpMethod method;
    private final int maxRequests;
    private final Duration window;
    private final Cache<String, Window> windows;

    public RateLimitInterceptor(HttpMethod method, int maxRequests, Duration window) {
        this.method = method;
        this.maxRequests = maxRequests;
        this.window = window;
        this.windows = Caffeine.newBuilder().expireAfterWrite(window).maximumSize(10_000).build();
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!method.matches(request.getMethod())) return true;
        Instant now = Instant.now();
        Window current = windows.get(request.getRemoteAddr(), ip -> new Window(now));
        if (current.count.incrementAndGet() > maxRequests) {
            long retryAfter = Math.max(1, Duration.between(now, current.startedAt.plus(window)).toSeconds());
            response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(retryAfter));
            throw new TooManyRequestsException(retryAfter);
        }
        return true;
    }

    private static final class Window {
        private final Instant startedAt;
        private final AtomicInteger count = new AtomicInteger();
        private Window(Instant startedAt) { this.startedAt = startedAt; }
    }
}
