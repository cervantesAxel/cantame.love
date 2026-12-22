package com.corazonmio.cantame.domain.serenata.dedication.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class SerenadeNotReceivingException extends AppException {
    public SerenadeNotReceivingException() {
        super(HttpStatus.CONFLICT, "This serenade is no longer receiving dedications");
    }
}
