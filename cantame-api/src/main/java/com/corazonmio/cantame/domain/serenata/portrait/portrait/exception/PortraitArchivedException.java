package com.corazonmio.cantame.domain.serenata.portrait.portrait.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class PortraitArchivedException extends AppException {
    public PortraitArchivedException() {
        super(HttpStatus.CONFLICT, "This portrait is archived and no longer changes");
    }
}
