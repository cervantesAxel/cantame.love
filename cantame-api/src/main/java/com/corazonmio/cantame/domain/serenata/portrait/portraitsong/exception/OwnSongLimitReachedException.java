package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class OwnSongLimitReachedException extends AppException {
    public OwnSongLimitReachedException(int max) {
        super(HttpStatus.CONFLICT, "A portrait takes at most " + max + " songs of its owner");
    }
}
