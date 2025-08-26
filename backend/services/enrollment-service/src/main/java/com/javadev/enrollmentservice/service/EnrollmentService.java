package com.javadev.enrollmentservice.service;

import com.javadev.enrollmentservice.dto.FailedCourseDto;
import com.javadev.enrollmentservice.dto.request.EnrollmentRequestDto;
import com.javadev.enrollmentservice.dto.request.EnrollmentStatusUpdateRequestDto;
import com.javadev.enrollmentservice.dto.request.GradeRequestDto;
import com.javadev.enrollmentservice.dto.response.EnrollmentResponseDto;
import com.javadev.enrollmentservice.model.Enrollment;
import com.javadev.security_library.models.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;

public interface EnrollmentService {
    List<EnrollmentResponseDto> getPendingEnrollments();

    List<EnrollmentResponseDto> getAllEnrollments();

    void approvePendingEnrollmentsForUser(Long userId);

    List<EnrollmentResponseDto> getMyEnrollments(UserPrincipal currentUser);


    List<FailedCourseDto> getFailedCourses(UserPrincipal currentUser);


    EnrollmentResponseDto assignGrade(Long enrollmentId, GradeRequestDto request);

    EnrollmentResponseDto updateEnrollmentStatus(Long enrollmentId, EnrollmentStatusUpdateRequestDto request);

    EnrollmentResponseDto requestEnrollment(EnrollmentRequestDto request, UserPrincipal currentUser);
}
