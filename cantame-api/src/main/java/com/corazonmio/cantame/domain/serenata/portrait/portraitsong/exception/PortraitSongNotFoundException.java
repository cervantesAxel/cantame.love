package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class PortraitSongNotFoundException extends AppException {
    public PortraitSongNotFoundException(java.util.UUID id) {
        super(HttpStatus.NOT_FOUND, "Portrait song " + id + " not found");
    }
}
