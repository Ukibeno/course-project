package com.javadev.common_library.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import org.springframework.http.HttpStatus;

import java.time.Instant; // CORRECTED: Using Instant for unambiguous UTC timestamps

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(description = "Standard API response wrapper for consistent communication")
public class ApiResponseWrapper<T> {

    @Schema(description = "Indicates if the request was successful", example = "true")
    private boolean success;

    @Schema(description = "A message describing the outcome of the request", example = "Operation successful")
    private String message;

    @Schema(description = "The HTTP status code for the response", example = "200")
    private Integer statusCode;

    @Schema(description = "Optional data payload returned by the API")
    private T data;

    @Schema(description = "Optional error details, typically for validation failures or specific error codes")
    private Object errors;

    @Schema(description = "The URL path where the error occurred", example = "/api/v1/users/students")
    private String path; // ADDED: Path for better error diagnostics

    @Schema(description = "Timestamp of the response in UTC", example = "2025-08-16T07:39:00.123Z")
    private Instant timestamp; // CORRECTED: Using Instant

    // === Static factory methods ===

    public static <T> ApiResponseWrapper<T> success(String message, T data) {
        return success(message, data, HttpStatus.OK);
    }

    public static <T> ApiResponseWrapper<T> success(String message) {
        return success(message, null, HttpStatus.OK);
    }

    public static <T> ApiResponseWrapper<T> success(String message, T data, HttpStatus status) {
        return ApiResponseWrapper.<T>builder()
                .success(true)
                .message(message)
                .data(data)
                .statusCode(status.value())
                .timestamp(Instant.now()) // CORRECTED
                .build();
    }

    public static <T> ApiResponseWrapper<T> error(String message, Object errors, HttpStatus status, String path) {
        return ApiResponseWrapper.<T>builder()
                .success(false)
                .message(message)
                .errors(errors)
                .statusCode(status.value())
                .path(path) // ADDED
                .timestamp(Instant.now()) // CORRECTED
                .build();
    }

    public static <T> ApiResponseWrapper<T> error(String message, HttpStatus status, String path) {
        return error(message, null, status, path);
    }


}