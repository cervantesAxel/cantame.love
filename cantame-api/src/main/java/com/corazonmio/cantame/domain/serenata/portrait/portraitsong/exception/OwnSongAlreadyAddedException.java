package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

/* The owner picked a song that is already among their own picks */
public class OwnSongAlreadyAddedException extends AppException {
    public OwnSongAlreadyAddedException() {
        super(HttpStatus.CONFLICT, "That song is already among your picks");
    }
}
