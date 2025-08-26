package com.javadev.user_service.exception;

import com.javadev.common_library.exceptions.ResourceNotFoundException;
import io.swagger.v3.oas.annotations.media.Schema;


@Schema(description = "Custom exception indicating a user was not found.")
public class UserNotFoundException extends ResourceNotFoundException {
    public UserNotFoundException(String message) {
        super(message);
    }

    public UserNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
}
