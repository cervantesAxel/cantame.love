package com.corazonmio.cantame.domain.serenata.season.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class SeasonAlreadyExistsException extends AppException {
    public SeasonAlreadyExistsException(String slug) {
        super(HttpStatus.CONFLICT, "Season " + slug + " already exists");
    }
}
