package com.corazonmio.cantame.domain.portrait.portrait.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class PortraitNotDraftException extends AppException {
    public PortraitNotDraftException() {
        super(HttpStatus.CONFLICT, "Only a portrait that has not been created yet can be discarded; archive the others");
    }
}
