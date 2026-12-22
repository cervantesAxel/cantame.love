package com.corazonmio.cantame.domain.serenata.serenade;

import java.security.SecureRandom;
import java.text.Normalizer;
import java.util.Locale;

import org.springframework.stereotype.Component;

/* Slug = normalized name + random suffix, e.g. "ana-8f3k2x". It is generated once and never changes. */
@Component
public class SlugGenerator {

    private static final String ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
    private static final int SUFFIX_LENGTH = 6;
    private static final int MAX_BASE_LENGTH = 30;
    private static final String FALLBACK_BASE = "serenata";

    private final SecureRandom random = new SecureRandom();

    public String generate(String displayName) {
        return slugify(displayName) + "-" + randomSuffix();
    }

    static String slugify(String input) {
        String slug = Normalizer.normalize(input == null ? "" : input, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        if (slug.length() > MAX_BASE_LENGTH) {
            slug = slug.substring(0, MAX_BASE_LENGTH).replaceAll("-+$", "");
        }
        return slug.isEmpty() ? FALLBACK_BASE : slug;
    }

    private String randomSuffix() {
        StringBuilder suffix = new StringBuilder(SUFFIX_LENGTH);
        for (int i = 0; i < SUFFIX_LENGTH; i++) {
            suffix.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        }
        return suffix.toString();
    }
}
