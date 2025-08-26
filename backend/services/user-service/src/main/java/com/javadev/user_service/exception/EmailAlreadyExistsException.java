package com.javadev.user_service.exception;


import com.javadev.common_library.exceptions.ConflictException; // Use ConflictException
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Custom exception for when an email address is already registered.")
public class EmailAlreadyExistsException extends ConflictException {
    public EmailAlreadyExistsException(String message) {
        super(message);
    }

    public EmailAlreadyExistsException(String message, Throwable cause) {
        super(message, cause);
    }
}