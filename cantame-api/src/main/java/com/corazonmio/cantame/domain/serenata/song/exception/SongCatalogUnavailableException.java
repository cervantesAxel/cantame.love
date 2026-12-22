package com.corazonmio.cantame.domain.serenata.song.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class SongCatalogUnavailableException extends AppException {
    public SongCatalogUnavailableException() {
        super(HttpStatus.SERVICE_UNAVAILABLE, "The song catalog is unavailable right now");
    }
}
