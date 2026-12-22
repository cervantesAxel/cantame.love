package com.corazonmio.cantame.infrastructure.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.corazonmio.cantame.domain.identityaccess.auth.oauth.OAuthFailureHandler;
import com.corazonmio.cantame.domain.identityaccess.auth.oauth.OAuthSuccessHandler;
import com.corazonmio.cantame.domain.identityaccess.security.AuthJwtConverter;
import com.corazonmio.cantame.domain.identityaccess.security.CookieBearerTokenResolver;
import com.corazonmio.cantame.domain.identityaccess.token.TokenService;
import com.corazonmio.cantame.infrastructure.http.RestAuthenticationEntryPoint;

@Configuration
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http,
            TokenService tokenService,
            CookieBearerTokenResolver tokenResolver,
            AuthJwtConverter jwtConverter,
            RestAuthenticationEntryPoint entryPoint,
            OAuthFailureHandler oAuthFailureHandler,
            OAuthSuccessHandler oAuthSuccessHandler,
            PublicEndpoints publicEndpoints
        ) throws Exception {
        return http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/auth/**", "/oauth2/**", "/login/oauth2/**").permitAll()
                .requestMatchers(publicEndpoints).permitAll()
                .anyRequest().authenticated())
            .oauth2ResourceServer(oauth -> oauth
                .bearerTokenResolver(tokenResolver)
                .authenticationEntryPoint(entryPoint)
                .accessDeniedHandler(entryPoint)
                .jwt(jwt -> jwt
                    .decoder(tokenService.accessDecoder())
                    .jwtAuthenticationConverter(jwtConverter)))
            .oauth2Login(oauth -> oauth
                .loginPage("/oauth2/authorization/google")
                .successHandler(oAuthSuccessHandler)
                .failureHandler(oAuthFailureHandler))
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(entryPoint)
                .accessDeniedHandler(entryPoint))
            .build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(CorsProperties props) {
        var config = new CorsConfiguration();
        config.setAllowedOrigins(props.allowedOrigins());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}