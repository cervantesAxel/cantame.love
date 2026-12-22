package com.corazonmio.cantame.domain.serenata.season.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class InvalidSeasonTimelineException extends AppException {
    public InvalidSeasonTimelineException() {
        super(HttpStatus.BAD_REQUEST, "A season must satisfy startsAt < receivingEndsAt <= opensAt");
    }
}
