package com.javadev.user_service.controller;

import com.javadev.common_library.dto.ApiResponseWrapper;
import com.javadev.common_library.dto.PagedResponse;
import com.javadev.common_library.enums.Permission;
import com.javadev.common_library.utils.Constants;
import com.javadev.security_library.models.UserPrincipal;
import com.javadev.user_service.dto.request.AdminUserCreateRequestDto;
import com.javadev.user_service.dto.request.PasswordChangeDto;
import com.javadev.user_service.dto.request.UpdateUserProfileRequestDto;
import com.javadev.user_service.dto.response.UserProfileDto;
import com.javadev.user_service.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Tag(name = "User Management", description = "API for managing user profiles and querying user information")
@SecurityRequirement(name = "bearerAuth")
public class UserController {
    private final UserService userService;


    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<UserProfileDto>> getCurrentUserProfile(
            @Parameter(hidden = true) @AuthenticationPrincipal UserPrincipal currentUser) {
        UserProfileDto userProfile = userService.getUserProfile(currentUser.getId());
        return ResponseEntity.ok(ApiResponseWrapper.success("User profile retrieved successfully", userProfile));
    }

//    @PutMapping("/{userId}")
//    @PreAuthorize("hasRole('ADMIN') ")
//    public ResponseEntity<ApiResponseWrapper<UserProfileDto>> updateCurrentUserProfile(
//            @Parameter(hidden = true) @AuthenticationPrincipal UserPrincipal currentUser,
//            @Valid @RequestBody UserProfileDto userProfileDto) {
//        UserProfileDto updatedProfile = userService.updateUserProfile(currentUser.getId(), userProfileDto);
//        return ResponseEntity.ok(ApiResponseWrapper.success("User profile updated successfully", updatedProfile));
//    }

    @PutMapping("/{userId}")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    public ResponseEntity<UserProfileDto> updateMyProfile(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserProfileRequestDto updateRequest // <-- USE THE NEW DTO
    ) {
        UserProfileDto updatedProfile = userService.updateStudentAcademics(userId, updateRequest);
        return ResponseEntity.ok(updatedProfile);
    }

    @PostMapping("/me/change-password")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<Void>> changePassword(
            @Parameter(hidden = true) @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody PasswordChangeDto passwordChangeDto) {
        userService.changePassword(currentUser.getId(), passwordChangeDto);
        return ResponseEntity.ok(ApiResponseWrapper.success("Password changed successfully", null));
    }

    @GetMapping("/{userId}")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<UserProfileDto>> getUserProfileById(
            @Parameter(description = "ID of the user to retrieve", example = "2") @PathVariable Long userId) {
        UserProfileDto userProfile = userService.getUserProfile(userId);
        return ResponseEntity.ok(ApiResponseWrapper.success("User profile retrieved successfully", userProfile));
    }


    @GetMapping("/all-users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<UserProfileDto>> getAllUsers(
            @Parameter(description = "Page number (0-indexed)", example = "0")
            @RequestParam(value = "page", defaultValue = Constants.DEFAULT_PAGE_NUMBER + "") int page,
            @Parameter(description = "Number of items per page", example = "10")
            @RequestParam(value = "size", defaultValue = Constants.DEFAULT_PAGE_SIZE + "") int size,
            @Parameter(description = "Field to sort by", example = "createdAt")
            @RequestParam(value = "sortBy", defaultValue = Constants.DEFAULT_SORT_BY) String sortBy,
            @Parameter(description = "Sort direction (asc/desc)", example = "desc")
            @RequestParam(value = "sortDir", defaultValue = Constants.DEFAULT_SORT_DIRECTION) String sortDir) {

        Pageable pageable = PageRequest.of(page, size, Sort.Direction.fromString(sortDir), sortBy);
        Page<UserProfileDto> userPage = userService.getAllUsers(pageable);
        PagedResponse<UserProfileDto> pagedResponse = new PagedResponse<>(
                userPage.getContent(),
                userPage.getNumber(),
                userPage.getSize(),
                userPage.getTotalElements(),
                userPage.getTotalPages(),
                userPage.isLast()
        );
        return ResponseEntity.ok(pagedResponse);
    }
    @GetMapping("/students")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<List<UserProfileDto>>> getAllStudents() {
        List<UserProfileDto> students = userService.getAllStudents();
        return ResponseEntity.ok(
                ApiResponseWrapper.success("Students retrieved successfully", students)
        );
    }

    @Operation(summary = "Create a new admin user")
    @PostMapping("/create-admin")
    public ResponseEntity<ApiResponseWrapper<UserProfileDto>> createAdminUser(
            @Valid @RequestBody AdminUserCreateRequestDto requestDto) {

        UserProfileDto newAdminProfile = userService.createAdminUser(requestDto);

        return new ResponseEntity<>(
                ApiResponseWrapper.success("Admin user created successfully.", newAdminProfile),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/students/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<UserProfileDto>> getStudentByMatriculationNumber(
            @Parameter(description = "Matriculation number of the student", example = "SCI20CSC009")
            @RequestParam String matriculationNumber) {

        UserProfileDto student = userService.getStudentByMatriculationNumber(matriculationNumber);
        return ResponseEntity.ok(ApiResponseWrapper.success("Student found successfully", student));
    }

    @DeleteMapping("/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<Void>> deleteUser(
            @Parameter(description = "ID of the user to delete", example = "2") @PathVariable Long userId) {
        userService.deleteUser(userId);
        return ResponseEntity.ok(ApiResponseWrapper.success("User deleted successfully", null));
    }
}