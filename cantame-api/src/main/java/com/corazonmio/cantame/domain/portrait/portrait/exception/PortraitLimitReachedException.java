package com.corazonmio.cantame.domain.portrait.portrait.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class PortraitLimitReachedException extends AppException {
    public PortraitLimitReachedException(int max) {
        super(HttpStatus.CONFLICT, "You can have at most " + max + (max == 1 ? " active portrait" : " active portraits") + "; archive one first");
    }
}
