package com.corazonmio.cantame.domain.serenata.dedication.exception;

import java.util.UUID;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class DedicationNotFoundException extends AppException {
    public DedicationNotFoundException(UUID id) {
        super(HttpStatus.NOT_FOUND, "Dedication with id " + id + " not found");
    }
}
