package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class ContributionLimitReachedException extends AppException {
    public ContributionLimitReachedException(int max) {
        super(HttpStatus.CONFLICT, "You can send at most " + max + " songs to a portrait");
    }
}
