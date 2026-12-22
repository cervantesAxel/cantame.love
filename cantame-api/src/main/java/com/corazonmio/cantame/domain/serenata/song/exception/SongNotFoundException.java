package com.corazonmio.cantame.domain.serenata.song.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class SongNotFoundException extends AppException {
    public SongNotFoundException(String id) {
        super(HttpStatus.NOT_FOUND, "Song with id " + id + " not found");
    }
}
