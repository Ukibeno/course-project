package com.javadev.enrollmentservice.controller;

import com.javadev.enrollmentservice.dto.EnrollmentStatusDto;
import com.javadev.enrollmentservice.enums.EnrollmentStatus;
import com.javadev.enrollmentservice.repository.EnrollmentRepository;
import com.javadev.enrollmentservice.service.EnrollmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/internal/enrollments")
@RequiredArgsConstructor
@Slf4j
public class EnrollmentInternalController {

    private final EnrollmentRepository enrollmentRepository;
    private final EnrollmentService enrollmentService;

    @GetMapping("/user/{userId}/failed-courses")
    public ResponseEntity<Set<Long>> getFailedCoursesForStudent(@PathVariable Long userId) {
        try {
            log.info("Fetching failed courses for user ID: {}", userId);
            Set<Long> failedCourseIds = enrollmentRepository.findFailedCourseIdsByUserId(userId);
            log.info("Found {} failed courses for user ID: {}", failedCourseIds.size(), userId);
            return ResponseEntity.ok(failedCourseIds);
        } catch (Exception e) {
            log.error("Error fetching failed courses for user ID {}: {}", userId, e.getMessage(), e);
            throw e; // Let global exception handler deal with this
        }
    }

    @PostMapping("/unlock-for-user/{userId}")
    public ResponseEntity<Void> unlockEnrollmentsForUser(@PathVariable Long userId) {
        try {
            log.info("Unlocking enrollments for user ID: {}", userId);

            // Validate userId
            if (userId == null || userId <= 0) {
                log.error("Invalid user ID: {}", userId);
                return ResponseEntity.badRequest().build();
            }

            // Call the service method that contains the core business logic
            enrollmentService.approvePendingEnrollmentsForUser(userId);

            log.info("Successfully unlocked enrollments for user ID: {}", userId);
            return ResponseEntity.ok().build();

        } catch (Exception e) {
            log.error("Error unlocking enrollments for user ID {}: {}", userId, e.getMessage(), e);
            throw e; // Let global exception handler deal with this
        }
    }

    @GetMapping("/user/{userId}/has-pending")
    public ResponseEntity<Map<String, Object>> hasPendingEnrollments(@PathVariable Long userId) {
        try {
            log.debug("Checking pending enrollments for user ID: {}", userId);
            boolean hasPending = enrollmentRepository.existsByUserIdAndStatus(userId,
                    EnrollmentStatus.PENDING_APPROVAL);

            return ResponseEntity.ok(Map.of(
                    "userId", userId,
                    "hasPendingEnrollments", hasPending
            ));
        } catch (Exception e) {
            log.error("Error checking pending enrollments for user ID {}: {}", userId, e.getMessage(), e);
            throw e;
        }
    }

    @GetMapping("/users/{userId}/courses/{courseId}/eligibility")
    public ResponseEntity<EnrollmentStatusDto> isEligibleToReview(
            @PathVariable Long userId,
            @PathVariable Long courseId) {

        log.info("Checking review eligibility for user {} in course {}", userId, courseId);

        Set<EnrollmentStatus> eligibleStatuses = Set.of(
                EnrollmentStatus.APPROVED
        );

        boolean isEligible = enrollmentRepository.existsByUserIdAndCourseIdAndStatusIn(
                userId,
                courseId,
                eligibleStatuses
        );

        return ResponseEntity.ok(new EnrollmentStatusDto(isEligible));
    }
}
