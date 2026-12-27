package com.corazonmio.cantame.domain.portrait.portrait.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class PortraitSealedException extends AppException {
    public PortraitSealedException() {
        super(HttpStatus.CONFLICT, "This portrait was already created: its songs can no longer be changed");
    }
}
