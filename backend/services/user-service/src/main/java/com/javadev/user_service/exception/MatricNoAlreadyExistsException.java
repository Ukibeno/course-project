package com.javadev.user_service.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT) // 409 Conflict
public class MatricNoAlreadyExistsException extends RuntimeException {
    public MatricNoAlreadyExistsException(String message) {
        super(message);
    }
}