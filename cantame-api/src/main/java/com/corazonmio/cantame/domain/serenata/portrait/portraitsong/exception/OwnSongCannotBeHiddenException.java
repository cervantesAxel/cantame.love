package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class OwnSongCannotBeHiddenException extends AppException {
    public OwnSongCannotBeHiddenException() {
        super(HttpStatus.CONFLICT, "Only the songs sent by others can be hidden");
    }
}
