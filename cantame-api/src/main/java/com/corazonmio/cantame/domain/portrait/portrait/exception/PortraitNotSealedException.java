package com.corazonmio.cantame.domain.portrait.portrait.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class PortraitNotSealedException extends AppException {
    public PortraitNotSealedException() {
        super(HttpStatus.CONFLICT, "This portrait has not been created yet");
    }
}
