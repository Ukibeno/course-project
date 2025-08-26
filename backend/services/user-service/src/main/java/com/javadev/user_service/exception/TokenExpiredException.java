package com.javadev.user_service.exception;

import com.javadev.common_library.exceptions.BusinessException;
import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;
@ResponseStatus(HttpStatus.UNAUTHORIZED) // Explicitly setting 401 for token expiry
@Schema(description = "Custom exception for expired or invalid tokens.")
public class TokenExpiredException extends BusinessException {
    public TokenExpiredException(String message) {
        super(message);
    }
    public TokenExpiredException(String message, Throwable cause) {
        super(message, cause);
    }
}
