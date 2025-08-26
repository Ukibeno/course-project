package com.javadev.user_service.controller;

import com.javadev.common_library.dto.ApiResponseWrapper;
import com.javadev.user_service.dto.request.LoginRequestDto;
import com.javadev.user_service.dto.request.RefreshTokenDto;
import com.javadev.user_service.dto.request.UserRegistrationDto;
import com.javadev.user_service.dto.response.AuthResponseDto;
import com.javadev.user_service.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "User authentication and registration API")
public class AuthController {

    private final AuthService authService;

//    @Operation(summary = "Register a new user",
//            description = "Registers a new user with the provided details and returns authentication tokens.",
//            responses = {
//                    @ApiResponse(responseCode = "201", description = "User registered successfully",
//                            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
//                                    schema = @Schema(implementation = ApiResponseWrapper.class))),
//                    @ApiResponse(responseCode = "400", description = "Invalid input or email/username already exists",
//                            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
//                                    schema = @Schema(implementation = ApiResponseWrapper.class)))
//            })
    @PostMapping("/register")
    public ResponseEntity<ApiResponseWrapper<AuthResponseDto>> registerUser(@Valid @RequestBody UserRegistrationDto registrationDto) {
        AuthResponseDto authResponse = authService.registerUser(registrationDto);
        return new ResponseEntity<>(ApiResponseWrapper.success("User registered successfully", authResponse), HttpStatus.CREATED);
    }

//    @Operation(summary = "Authenticate user and generate JWT tokens",
//            description = "Logs in a user with username/email and password, returning access and refresh tokens.",
//            responses = {
//                    @ApiResponse(responseCode = "200", description = "User authenticated successfully",
//                            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
//                                    schema = @Schema(implementation = ApiResponseWrapper.class))),
//                    @ApiResponse(responseCode = "401", description = "Invalid credentials",
//                            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
//                                    schema = @Schema(implementation = ApiResponseWrapper.class)))
//            })
    @PostMapping("/login")
    public ResponseEntity<ApiResponseWrapper<AuthResponseDto>> authenticateUser(@Valid @RequestBody LoginRequestDto loginRequest) {
        AuthResponseDto authResponse = authService.authenticateUser(loginRequest);
        return ResponseEntity.ok(ApiResponseWrapper.success("User authenticated successfully", authResponse));
    }

//    @Operation(summary = "Refresh access token using refresh token",
//            description = "Provides a new access token and refresh token using an existing refresh token.",
//            responses = {
//                    @ApiResponse(responseCode = "200", description = "Tokens refreshed successfully",
//                            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
//                                    schema = @Schema(implementation = ApiResponseWrapper.class))),
//                    @ApiResponse(responseCode = "401", description = "Invalid or expired refresh token",
//                            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
//                                    schema = @Schema(implementation = ApiResponseWrapper.class)))
//            })
    @PostMapping("/refresh-token")
    public ResponseEntity<ApiResponseWrapper<AuthResponseDto>> refreshAccessToken(@Valid @RequestBody RefreshTokenDto refreshTokenDto) {
        AuthResponseDto authResponse = authService.refreshAccessToken(refreshTokenDto);
        return ResponseEntity.ok(ApiResponseWrapper.success("Access token refreshed successfully", authResponse));
    }
}