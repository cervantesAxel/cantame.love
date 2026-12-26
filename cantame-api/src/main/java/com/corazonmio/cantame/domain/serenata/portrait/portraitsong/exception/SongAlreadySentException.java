package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

/* A visitor sent the same song twice from the same device. Other devices can send it: that is one more vote. */
public class SongAlreadySentException extends AppException {
    public SongAlreadySentException() {
        super(HttpStatus.CONFLICT, "You already sent that song to this portrait");
    }
}
