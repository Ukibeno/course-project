//package com.javadev.user_service.controller;
//
//import com.javadev.common_library.dto.ApiResponseWrapper;
//import com.javadev.common_library.dto.PagedResponse;
//import com.javadev.common_library.utils.Constants;
//import com.javadev.user_service.dto.request.AdminUserCreateRequestDto;
//import com.javadev.user_service.dto.response.UserProfileDto;
//import com.javadev.user_service.service.UserService;
//import io.swagger.v3.oas.annotations.Operation;
//import io.swagger.v3.oas.annotations.Parameter;
//import io.swagger.v3.oas.annotations.security.SecurityRequirement;
//import io.swagger.v3.oas.annotations.tags.Tag;
//import jakarta.validation.Valid;
//import lombok.RequiredArgsConstructor;
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.PageRequest;
//import org.springframework.data.domain.Pageable;
//import org.springframework.data.domain.Sort;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.web.bind.annotation.*;
//
//@RestController
//@RequestMapping("/api/v1/admin/users") // A dedicated path for admin actions
//@RequiredArgsConstructor
//@Tag(name = "Admin User Management", description = "APIs for administrators to manage all users.")
//@SecurityRequirement(name = "bearerAuth")
//@PreAuthorize("hasRole('ADMIN')") // Secures all methods in this controller
//public class AdminUserController {
//
//    private final UserService userService;
//
//    @Operation(summary = "Create a new admin user")
//    @PostMapping("/create-admin")
//    public ResponseEntity<ApiResponseWrapper<UserProfileDto>> createAdminUser(
//            @Valid @RequestBody AdminUserCreateRequestDto requestDto) {
//
//        UserProfileDto newAdminProfile = userService.createAdminUser(requestDto);
//
//        return new ResponseEntity<>(
//                ApiResponseWrapper.success("Admin user created successfully.", newAdminProfile),
//                HttpStatus.CREATED
//        );
//    }
//}