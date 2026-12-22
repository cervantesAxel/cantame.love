package com.corazonmio.cantame.domain.serenata.dedication.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class SerenadeSealedException extends AppException {
    public SerenadeSealedException() {
        super(HttpStatus.FORBIDDEN, "The dedications stay sealed until the serenade opens");
    }
}
