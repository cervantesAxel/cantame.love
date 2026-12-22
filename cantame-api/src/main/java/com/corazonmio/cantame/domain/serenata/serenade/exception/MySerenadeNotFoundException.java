package com.corazonmio.cantame.domain.serenata.serenade.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class MySerenadeNotFoundException extends AppException {
    public MySerenadeNotFoundException() {
        super(HttpStatus.NOT_FOUND, "You have no serenade for the current season");
    }
}
