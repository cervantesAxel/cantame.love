package com.corazonmio.cantame.domain.serenata.serenade.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class SerenadeCreationClosedException extends AppException {
    public SerenadeCreationClosedException() {
        super(HttpStatus.CONFLICT, "The period to create serenades for this season has ended");
    }
}
