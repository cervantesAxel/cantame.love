package com.corazonmio.cantame.domain.serenata.portrait.portrait.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class PortraitLimitReachedException extends AppException {
    public PortraitLimitReachedException(int max) {
        super(HttpStatus.CONFLICT, "You can have at most " + max + " active portraits; archive one first");
    }
}
