package com.javadev.enrollmentservice.exception;

import com.javadev.common_library.dto.ApiResponseWrapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.stream.Collectors;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    // Handles validation errors (e.g., @NotNull, @NotBlank)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ResponseEntity<ApiResponseWrapper<Object>> handleValidationExceptions(MethodArgumentNotValidException ex, HttpServletRequest request) {
        String errors = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .collect(Collectors.joining(", "));
        log.warn("Validation error at {}: {}", request.getRequestURI(), errors);
        // CORRECTED: Added the request path to the error response
        return new ResponseEntity<>(ApiResponseWrapper.error("Validation failed", errors, HttpStatus.BAD_REQUEST, request.getRequestURI()), HttpStatus.BAD_REQUEST);
    }

    // Handles 404 Not Found errors
    @ExceptionHandler(ResourceNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ResponseEntity<ApiResponseWrapper<Object>> handleResourceNotFound(ResourceNotFoundException ex, HttpServletRequest request) {
        log.warn("Resource not found at {}: {}", request.getRequestURI(), ex.getMessage());
        // CORRECTED: Added the request path
        return new ResponseEntity<>(ApiResponseWrapper.error(ex.getMessage(), HttpStatus.NOT_FOUND, request.getRequestURI()), HttpStatus.NOT_FOUND);
    }

    // Handles 409 Conflict errors (e.g., already enrolled)
    @ExceptionHandler(AlreadyEnrolledException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ResponseEntity<ApiResponseWrapper<Object>> handleAlreadyEnrolled(AlreadyEnrolledException ex, HttpServletRequest request) {
        log.warn("Conflict error at {}: {}", request.getRequestURI(), ex.getMessage());
        // CORRECTED: Added the request path
        return new ResponseEntity<>(ApiResponseWrapper.error(ex.getMessage(), HttpStatus.CONFLICT, request.getRequestURI()), HttpStatus.CONFLICT);
    }

    // Handles 400 Bad Request errors (e.g., invalid state transition)
    @ExceptionHandler({InvalidStateException.class, IllegalArgumentException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ResponseEntity<ApiResponseWrapper<Object>> handleInvalidState(RuntimeException ex, HttpServletRequest request) {
        log.warn("Bad request error at {}: {}", request.getRequestURI(), ex.getMessage());
        // CORRECTED: Added the request path
        return new ResponseEntity<>(ApiResponseWrapper.error(ex.getMessage(), HttpStatus.BAD_REQUEST, request.getRequestURI()), HttpStatus.BAD_REQUEST);
    }

    /**
     * THIS IS THE NEW, MISSING HANDLER.
     * It specifically catches AccessDeniedException (which is thrown by @PreAuthorize)
     * and returns a proper 403 Forbidden response.
     */
    @ExceptionHandler(AccessDeniedException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public ResponseEntity<ApiResponseWrapper<Object>> handleAccessDenied(AccessDeniedException ex, HttpServletRequest request) {
        log.warn("Access Denied for {}: {}", request.getRequestURI(), ex.getMessage());
        // CORRECTED: Added the request path
        return new ResponseEntity<>(
                ApiResponseWrapper.error("Access denied. You do not have permission to perform this action.", HttpStatus.FORBIDDEN, request.getRequestURI()),
                HttpStatus.FORBIDDEN
        );
    }

    // A catch-all for any other unexpected exceptions
    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public ResponseEntity<ApiResponseWrapper<Object>> handleAllUncaughtException(Exception ex, HttpServletRequest request) {
        log.error("An unexpected internal server error occurred at {}: {}", request.getRequestURI(), ex.getMessage(), ex);
        // CORRECTED: Added the request path
        return new ResponseEntity<>(
                ApiResponseWrapper.error("An unexpected internal server error occurred.", HttpStatus.INTERNAL_SERVER_ERROR, request.getRequestURI()),
                HttpStatus.INTERNAL_SERVER_ERROR
        );
    }
}