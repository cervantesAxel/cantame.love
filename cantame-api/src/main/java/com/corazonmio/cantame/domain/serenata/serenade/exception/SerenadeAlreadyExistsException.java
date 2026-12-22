package com.corazonmio.cantame.domain.serenata.serenade.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class SerenadeAlreadyExistsException extends AppException {
    public SerenadeAlreadyExistsException() {
        super(HttpStatus.CONFLICT, "You already have a serenade for the current season");
    }
}
