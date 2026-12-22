package com.corazonmio.cantame.domain.serenata.serenade.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class SerenadeNotFoundException extends AppException {
    public SerenadeNotFoundException(String slug) {
        super(HttpStatus.NOT_FOUND, "Serenade with slug " + slug + " not found");
    }
}
