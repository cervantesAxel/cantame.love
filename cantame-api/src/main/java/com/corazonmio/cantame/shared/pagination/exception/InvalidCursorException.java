package com.corazonmio.cantame.shared.pagination.exception;

import org.springframework.http.HttpStatus;

import com.corazonmio.cantame.shared.exception.AppException;

public class InvalidCursorException extends AppException {
    public InvalidCursorException() {
        super(HttpStatus.BAD_REQUEST, "Invalid pagination cursor");
    }
}
