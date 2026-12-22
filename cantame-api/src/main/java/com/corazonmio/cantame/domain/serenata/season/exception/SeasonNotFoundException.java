package com.corazonmio.cantame.domain.serenata.season.exception;

import java.util.UUID;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class SeasonNotFoundException extends AppException {
    public SeasonNotFoundException(UUID id) {
        super(HttpStatus.NOT_FOUND, "Season with id " + id + " not found");
    }
}
