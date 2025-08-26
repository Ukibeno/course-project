package com.javadev.enrollmentservice.controller;

import com.javadev.common_library.dto.ApiResponseWrapper;
import com.javadev.enrollmentservice.dto.FailedCourseDto;
import com.javadev.enrollmentservice.dto.request.EnrollmentRequestDto;
import com.javadev.enrollmentservice.dto.request.EnrollmentStatusUpdateRequestDto;
import com.javadev.enrollmentservice.dto.request.GradeRequestDto;
import com.javadev.enrollmentservice.dto.response.EnrollmentResponseDto;
import com.javadev.enrollmentservice.service.EnrollmentService;
import com.javadev.security_library.models.UserPrincipal;
import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {
    private final EnrollmentService enrollmentService;

    @PostMapping("/request")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<EnrollmentResponseDto>> requestEnrollment(
            @Valid @RequestBody EnrollmentRequestDto request,
            @Parameter(hidden = true) @AuthenticationPrincipal UserPrincipal currentUser) {

        EnrollmentResponseDto newEnrollment = enrollmentService.requestEnrollment(request, currentUser);
        return new ResponseEntity<>(
                ApiResponseWrapper.success("Enrollment request submitted successfully. Awaiting admin approval.", newEnrollment),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<List<EnrollmentResponseDto>>> getMyEnrollments(
            @Parameter(hidden = true) @AuthenticationPrincipal UserPrincipal currentUser) {
        List<EnrollmentResponseDto> enrollments = enrollmentService.getMyEnrollments(currentUser);
        return ResponseEntity.ok(ApiResponseWrapper.success("Enrollments retrieved successfully.", enrollments));
    }

    @GetMapping("/me/failed-courses")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<List<FailedCourseDto>>> getMyFailedCourses(
            @Parameter(hidden = true) @AuthenticationPrincipal UserPrincipal currentUser) {
        List<FailedCourseDto> failedCourses = enrollmentService.getFailedCourses(currentUser);
        return ResponseEntity.ok(ApiResponseWrapper.success("Failed courses retrieved successfully.", failedCourses));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{enrollmentId}/status")
    public ResponseEntity<ApiResponseWrapper<EnrollmentResponseDto>> updateStatus(
            @PathVariable Long enrollmentId,
            @Valid @RequestBody EnrollmentStatusUpdateRequestDto request) {

        EnrollmentResponseDto updatedEnrollment = enrollmentService.updateEnrollmentStatus(enrollmentId, request);
        return ResponseEntity.ok(ApiResponseWrapper.success("Enrollment status updated successfully.", updatedEnrollment));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{enrollmentId}/grade")
    public ResponseEntity<ApiResponseWrapper<EnrollmentResponseDto>> assignGrade(
            @PathVariable Long enrollmentId,
            @Valid @RequestBody GradeRequestDto request) {

        EnrollmentResponseDto gradedEnrollment = enrollmentService.assignGrade(enrollmentId, request);
        return ResponseEntity.ok(ApiResponseWrapper.success("Grade assigned successfully.", gradedEnrollment));
    }

    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<List<EnrollmentResponseDto>>> getPendingEnrollments() {
        List<EnrollmentResponseDto> enrollments = enrollmentService.getPendingEnrollments();
        return ResponseEntity.ok(ApiResponseWrapper.success("Pending enrollments retrieved successfully.", enrollments));
    }
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<List<EnrollmentResponseDto>>> getAllEnrollments() {
        List<EnrollmentResponseDto> enrollments = enrollmentService.getAllEnrollments();
        return ResponseEntity.ok(ApiResponseWrapper.success("All enrollments retrieved successfully.", enrollments));
    }

}