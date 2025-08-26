//package com.javadev.enrollmentservice.controller;
//
//import com.javadev.common_library.dto.ApiResponseWrapper;
//import com.javadev.enrollmentservice.dto.request.EnrollmentStatusUpdateRequestDto;
//import com.javadev.enrollmentservice.dto.request.GradeRequestDto;
//import com.javadev.enrollmentservice.dto.response.EnrollmentResponseDto;
//import com.javadev.enrollmentservice.service.EnrollmentService;
//import jakarta.validation.Valid;
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.web.bind.annotation.*;
//
//// This controller handles actions initiated by administrators.
//@RestController
//@RequestMapping("/api/v1/admin/enrollments")
//@RequiredArgsConstructor
//@PreAuthorize("hasRole('ADMIN')")
//public class AdminEnrollmentController {
//    private final EnrollmentService enrollmentService;
//
//    @PatchMapping("/{enrollmentId}/status")
//    public ResponseEntity<ApiResponseWrapper<EnrollmentResponseDto>> updateStatus(
//            @PathVariable Long enrollmentId,
//            @Valid @RequestBody EnrollmentStatusUpdateRequestDto request) {
//
//        EnrollmentResponseDto updatedEnrollment = enrollmentService.updateEnrollmentStatus(enrollmentId, request);
//        return ResponseEntity.ok(ApiResponseWrapper.success("Enrollment status updated successfully.", updatedEnrollment));
//    }
//
//    @PostMapping("/{enrollmentId}/grade")
//    public ResponseEntity<ApiResponseWrapper<EnrollmentResponseDto>> assignGrade(
//            @PathVariable Long enrollmentId,
//            @Valid @RequestBody GradeRequestDto request) {
//
//        EnrollmentResponseDto gradedEnrollment = enrollmentService.assignGrade(enrollmentId, request);
//        return ResponseEntity.ok(ApiResponseWrapper.success("Grade assigned successfully.", gradedEnrollment));
//    }
//}
