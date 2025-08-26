package com.javadev.user_service.controller;

import com.javadev.user_service.dto.response.UserInternalDto;
import com.javadev.user_service.dto.response.UserProfileDto;
import com.javadev.user_service.service.UserService;
import io.swagger.v3.oas.annotations.Hidden;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/internal/users")
@RequiredArgsConstructor
@Tag(name = "User Internal API", description = "Internal API for other services to retrieve basic user information (secured by API Gateway)")
@Hidden // Hide from public Swagger UI
public class UserInternalController {

    private final UserService userService;

    // Main endpoint that payment-service is calling
    @GetMapping("/{userId}")  // ← Fixed the typo, removed the extra "("
    @Operation(summary = "Get user profile by ID (Internal)", description = "Internal endpoint for service-to-service communication")
    public ResponseEntity<UserProfileDto> getUserById(
            @Parameter(description = "User ID") @PathVariable Long userId) {
        UserProfileDto userProfile = userService.findUserProfileById(userId);
        return ResponseEntity.ok(userProfile);
    }

    @GetMapping("/batch")
    public ResponseEntity<List<UserProfileDto>> getUsersByIds(@RequestParam List<Long> userIds) {
        List<UserProfileDto> users = userService.findUsersByIds(userIds);
        return ResponseEntity.ok(users);
    }
}
