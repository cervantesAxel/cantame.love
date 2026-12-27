package com.corazonmio.cantame.domain.portrait.portrait.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class PortraitNeedsSongsException extends AppException {
    public PortraitNeedsSongsException(int min) {
        super(HttpStatus.CONFLICT, "Add at least " + min + (min == 1 ? " song" : " songs") + " before creating the portrait");
    }
}
