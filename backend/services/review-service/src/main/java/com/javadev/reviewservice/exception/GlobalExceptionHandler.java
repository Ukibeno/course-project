package com.javadev.reviewservice.exception;

import com.javadev.common_library.dto.ApiResponseWrapper;
import jakarta.servlet.http.HttpServletRequest; // Import this
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.stream.Collectors;

/**
 * A centralized exception handler for the entire review-service.
 * It catches specific exceptions and formats them into a consistent
 * ApiResponseWrapper, ensuring a clean and predictable error contract for API clients.
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    /**
     * Handles validation errors from @Valid annotations on request bodies.
     * Returns a 400 Bad Request with a detailed message.
     */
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

    /**
     * Handles cases where a user has already submitted a review.
     * Returns a 409 Conflict.
     */
    @ExceptionHandler(AlreadyExistsException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ResponseEntity<ApiResponseWrapper<Object>> handleAlreadyExists(AlreadyExistsException ex, HttpServletRequest request) {
        log.warn("Conflict error at {}: {}", request.getRequestURI(), ex.getMessage());
        // CORRECTED: Added the request path
        return new ResponseEntity<>(ApiResponseWrapper.error(ex.getMessage(), HttpStatus.CONFLICT, request.getRequestURI()), HttpStatus.CONFLICT);
    }

    /**
     * Handles cases where a user is not eligible to perform an action (e.g., leave a review).
     * Returns a 403 Forbidden.
     */
    @ExceptionHandler(NotEligibleException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public ResponseEntity<ApiResponseWrapper<Object>> handleNotEligible(NotEligibleException ex, HttpServletRequest request) {
        log.warn("Eligibility error at {}: {}", request.getRequestURI(), ex.getMessage());
        // CORRECTED: Added the request path
        return new ResponseEntity<>(ApiResponseWrapper.error(ex.getMessage(), HttpStatus.FORBIDDEN, request.getRequestURI()), HttpStatus.FORBIDDEN);
    }

    /**
     * Handles security-related access denied errors from @PreAuthorize.
     * Returns a 403 Forbidden.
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

    /**
     * A catch-all for any other unexpected exceptions.
     * Returns a generic 500 Internal Server Error to avoid leaking implementation details.
     */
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