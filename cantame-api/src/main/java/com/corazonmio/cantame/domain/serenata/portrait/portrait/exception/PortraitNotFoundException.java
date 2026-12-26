package com.corazonmio.cantame.domain.serenata.portrait.portrait.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class PortraitNotFoundException extends AppException {
    public PortraitNotFoundException(String slug) {
        super(HttpStatus.NOT_FOUND, "Portrait " + slug + " not found");
    }
}
