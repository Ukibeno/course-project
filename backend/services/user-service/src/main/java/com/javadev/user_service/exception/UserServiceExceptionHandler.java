package com.javadev.user_service.exception;

import com.javadev.common_library.dto.ApiResponseWrapper;
import com.javadev.common_library.exceptions.BusinessException;
import com.javadev.common_library.exceptions.ValidationException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice; // CORRECTED: Import changed

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice // CORRECTED: Changed from @ControllerAdvice
@Slf4j
public class UserServiceExceptionHandler {

    // Handler for resource conflicts (HTTP 409)
    @ExceptionHandler({
            UsernameAlreadyExistsException.class,
            EmailAlreadyExistsException.class,
            MatricNoAlreadyExistsException.class
    })
    public ResponseEntity<ApiResponseWrapper<Object>> handleConflictExceptions(RuntimeException ex, HttpServletRequest request) {
        log.warn("Conflict error at {}: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(ApiResponseWrapper.error(ex.getMessage(), HttpStatus.CONFLICT, request.getRequestURI()));
    }

    // Handler for business logic errors (HTTP 400)
    @ExceptionHandler({
            BusinessException.class,
            ValidationException.class,
            InvalidTokenException.class
    })
    public ResponseEntity<ApiResponseWrapper<Object>> handleBadRequestExceptions(RuntimeException ex, HttpServletRequest request) {
        log.warn("Bad request error at {}: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponseWrapper.error(ex.getMessage(), HttpStatus.BAD_REQUEST, request.getRequestURI()));
    }

    // Handler for authentication exceptions (HTTP 401)
    @ExceptionHandler({
            AuthenticationException.class,
            BadCredentialsException.class,
            TokenExpiredException.class
    })
    public ResponseEntity<ApiResponseWrapper<Object>> handleAuthenticationExceptions(AuthenticationException ex, HttpServletRequest request) {
        String message = ex instanceof BadCredentialsException ? "Invalid email or password." : ex.getMessage();
        log.warn("Authentication exception at {}: {}", request.getRequestURI(), message);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponseWrapper.error(message, HttpStatus.UNAUTHORIZED, request.getRequestURI()));
    }

    // Handler for access denied exceptions (HTTP 403)
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponseWrapper<Object>> handleAccessDeniedException(AccessDeniedException ex, HttpServletRequest request) {
        log.warn("Access denied for {}: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ApiResponseWrapper.error("Access denied. You do not have permission to perform this action.", HttpStatus.FORBIDDEN, request.getRequestURI()));
    }

    // Handler for invalid method arguments (HTTP 400)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponseWrapper<Object>> handleValidationErrors(MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = error instanceof FieldError ? ((FieldError) error).getField() : error.getObjectName();
            errors.put(fieldName, error.getDefaultMessage());
        });
        log.warn("Validation failed at {}: {}", request.getRequestURI(), errors);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponseWrapper.error("Validation failed", errors, HttpStatus.BAD_REQUEST, request.getRequestURI()));
    }

    // The single catch-all for any other unexpected exceptions (HTTP 500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponseWrapper<Object>> handleGenericException(Exception ex, HttpServletRequest request) {
        log.error("An unexpected error occurred at {}: {}", request.getRequestURI(), ex.getMessage(), ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponseWrapper.error("An unexpected internal server error occurred.", HttpStatus.INTERNAL_SERVER_ERROR, request.getRequestURI()));
    }
}