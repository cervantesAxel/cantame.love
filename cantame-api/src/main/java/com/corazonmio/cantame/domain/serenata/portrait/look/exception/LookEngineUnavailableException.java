package com.corazonmio.cantame.domain.serenata.portrait.look.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class LookEngineUnavailableException extends AppException {
    public LookEngineUnavailableException() {
        super(HttpStatus.SERVICE_UNAVAILABLE, "The rules that build the figure are not available yet, so the portrait cannot be archived");
    }
}
