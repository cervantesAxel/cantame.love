package com.corazonmio.cantame.infrastructure.config;
import java.time.Duration;

import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.web.method.HandlerTypePredicate;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.PathMatchConfigurer;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.corazonmio.cantame.infrastructure.http.RateLimitInterceptor;

import lombok.RequiredArgsConstructor;

@Configuration
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@RequiredArgsConstructor
public class WebConfig implements WebMvcConfigurer {
    private final RateLimitProperties rateLimit;

    @Override
    public void configurePathMatch(PathMatchConfigurer configurer) {
        configurer.addPathPrefix("/api/v1",
            HandlerTypePredicate.forBasePackage("com.corazonmio.cantame"));
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new RateLimitInterceptor(HttpMethod.GET, rateLimit.searchPerMinute(), Duration.ofMinutes(1)))
                .addPathPatterns("/api/v1/songs/search");
        registry.addInterceptor(new RateLimitInterceptor(HttpMethod.GET, rateLimit.previewPerMinute(), Duration.ofMinutes(1)))
                .addPathPatterns("/api/v1/songs/*/preview");
        registry.addInterceptor(new RateLimitInterceptor(HttpMethod.POST, rateLimit.dedicatePerMinute(), Duration.ofMinutes(1)))
                .addPathPatterns("/api/v1/serenades/*/dedications");
        registry.addInterceptor(new RateLimitInterceptor(HttpMethod.POST, rateLimit.contributePerMinute(), Duration.ofMinutes(1)))
                .addPathPatterns("/api/v1/portraits/*/songs");
    }
}