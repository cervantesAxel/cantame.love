package com.corazonmio.cantame.domain.serenata.season.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class NoActiveSeasonException extends AppException {
    public NoActiveSeasonException() {
        super(HttpStatus.CONFLICT, "There is no season in progress");
    }
}
