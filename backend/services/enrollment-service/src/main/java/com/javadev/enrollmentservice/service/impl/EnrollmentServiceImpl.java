// File: enrollment-service/src/main/java/com/javadev/enrollmentservice/service/impl/EnrollmentServiceImpl.java

package com.javadev.enrollmentservice.service.impl;

import com.javadev.common_library.enums.Grade;
import com.javadev.common_library.enums.Semester;
import com.javadev.common_library.exceptions.ResourceNotFoundException;
import com.javadev.enrollmentservice.client.CourseServiceClient;
import com.javadev.enrollmentservice.client.PaymentServiceClient;
import com.javadev.enrollmentservice.client.UserServiceClient;
import com.javadev.enrollmentservice.dto.CourseBasicDto;
import com.javadev.enrollmentservice.dto.FailedCourseDto;
import com.javadev.enrollmentservice.dto.UserProfileDto;
import com.javadev.enrollmentservice.dto.request.EnrollmentRequestDto;
import com.javadev.enrollmentservice.dto.request.EnrollmentStatusUpdateRequestDto;
import com.javadev.enrollmentservice.dto.request.GradeRequestDto;
import com.javadev.enrollmentservice.dto.response.EnrollmentResponseDto;
import com.javadev.enrollmentservice.enums.EnrollmentStatus;
import com.javadev.enrollmentservice.exception.AlreadyEnrolledException;
import com.javadev.enrollmentservice.exception.InvalidStateException;
import com.javadev.enrollmentservice.exception.PaymentRequiredException;
import com.javadev.enrollmentservice.exception.ServiceUnavailableException;
import com.javadev.enrollmentservice.mapper.EnrollmentMapper;
import com.javadev.enrollmentservice.model.Enrollment;
import com.javadev.enrollmentservice.repository.EnrollmentRepository;
import com.javadev.enrollmentservice.service.EnrollmentService;
import com.javadev.security_library.models.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class EnrollmentServiceImpl implements EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final EnrollmentMapper enrollmentMapper;
    private final PaymentServiceClient paymentServiceClient;
    private final UserServiceClient userServiceClient;
    private final CourseServiceClient courseServiceClient;

    @Override
    @Transactional
    public EnrollmentResponseDto requestEnrollment(EnrollmentRequestDto request, UserPrincipal currentUser) {
        Long userId = currentUser.getId();
        Long courseId = request.getCourseId();

        log.info("Processing enrollment request for user {} in course {}", userId, courseId);

        if (enrollmentRepository.existsByUserIdAndCourseIdAndStatusIn(
                userId, courseId, Set.of(EnrollmentStatus.PENDING_APPROVAL, EnrollmentStatus.APPROVED))) {
            throw new AlreadyEnrolledException("You have an active or pending enrollment for this course.");
        }

        UserProfileDto student = safelyGetUserProfile(userId);
        if (student.getAcademicLevel() == null || student.getSemester() == null) {
            throw new IllegalStateException("Your academic status is not set. Please contact an administrator.");
        }

        Boolean hasPaid = safelyCheckPayment(userId, student.getAcademicLevel(), student.getSemester());
        if (Boolean.FALSE.equals(hasPaid)) {
            throw new PaymentRequiredException("Active payment is required for the current session to enroll in courses.");
        }
        log.info("Payment confirmed for student {}. Proceeding with enrollment request.", userId);

        String comment = checkPrerequisites(userId, courseId);

        Enrollment newEnrollment = Enrollment.builder()
                .userId(userId)
                .courseId(courseId)
                .status(EnrollmentStatus.PENDING_APPROVAL)
                .comment(comment)
                .build();

        Enrollment savedEnrollment = enrollmentRepository.save(newEnrollment);
        log.info("Created new PENDING enrollment for student {} in course {}", userId, courseId);

        return enrich(savedEnrollment);
    }

    @Override
    @Transactional
    public void approvePendingEnrollmentsForUser(Long userId) {
        log.info("Approving all pending enrollments for user ID: {}", userId);
        List<Enrollment> pendingEnrollments =
                enrollmentRepository.findByUserIdAndStatus(userId, EnrollmentStatus.PENDING_APPROVAL);

        if (pendingEnrollments.isEmpty()) {
            log.info("No pending enrollments found for user ID: {}", userId);
            return;
        }

        pendingEnrollments.forEach(enrollment -> enrollment.setStatus(EnrollmentStatus.APPROVED));
        enrollmentRepository.saveAll(pendingEnrollments);
        log.info("Successfully approved {} pending enrollments for user ID: {}", pendingEnrollments.size(), userId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FailedCourseDto> getFailedCourses(UserPrincipal currentUser) {
        Set<Long> failedCourseIds = enrollmentRepository.findFailedCourseIdsByUserId(currentUser.getId());
        if (failedCourseIds.isEmpty()) {
            return Collections.emptyList();
        }

        List<CourseBasicDto> courseDetails = safelyGetCoursesByIds(failedCourseIds);

        return courseDetails.stream()
                .map(course -> FailedCourseDto.builder()
                        .courseId(course.getId())
                        .courseCode(course.getCourseCode())
                        .courseTitle(course.getTitle())
                        .academicLevel(course.getAcademicLevel())
                        .semester(course.getSemester())
                        .grade(Grade.FAIL)
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public EnrollmentResponseDto updateEnrollmentStatus(Long enrollmentId, EnrollmentStatusUpdateRequestDto request) {
        Enrollment enrollment = getEnrollmentEntityById(enrollmentId);
        if (enrollment.getStatus() != EnrollmentStatus.PENDING_APPROVAL) {
            throw new InvalidStateException("Can only approve or reject enrollments that are in PENDING state.");
        }
        if (request.getStatus() != EnrollmentStatus.APPROVED && request.getStatus() != EnrollmentStatus.REJECTED) {
            throw new IllegalArgumentException("Status must be either APPROVED or REJECTED.");
        }

        enrollment.setStatus(request.getStatus());
        enrollment.setComment(request.getComment());
        Enrollment savedEnrollment = enrollmentRepository.save(enrollment);
        log.info("Admin updated enrollment {} to status {}", enrollmentId, request.getStatus());

        return enrich(savedEnrollment);
    }

    @Override
    @Transactional
    public EnrollmentResponseDto assignGrade(Long enrollmentId, GradeRequestDto request) {
        Enrollment enrollment = getEnrollmentEntityById(enrollmentId);
        if (enrollment.getStatus() != EnrollmentStatus.APPROVED) {
            throw new InvalidStateException("Cannot assign a grade to an enrollment that is not APPROVED.");
        }

        enrollment.setGrade(request.getGrade());
        Enrollment savedEnrollment = enrollmentRepository.save(enrollment);
        log.info("Admin assigned grade {} to enrollment {}", request.getGrade(), enrollmentId);

        if (request.getGrade().isFailingGrade()) {
            log.warn("Student {} has FAILED course {}. This will be available for re-registration suggestions.",
                    enrollment.getUserId(), enrollment.getCourseId());
        }

        return enrich(savedEnrollment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EnrollmentResponseDto> getMyEnrollments(UserPrincipal currentUser) {
        List<Enrollment> enrollments =
                enrollmentRepository.findByUserIdOrderByEnrolledAtDesc(currentUser.getId());
        return enrichBatch(enrollments);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EnrollmentResponseDto> getAllEnrollments() {
        List<Enrollment> enrollments = enrollmentRepository.findAll();
        return enrichBatch(enrollments);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EnrollmentResponseDto> getPendingEnrollments() {
        List<Enrollment> enrollments = enrollmentRepository.findByStatus(EnrollmentStatus.PENDING_APPROVAL);
        return enrichBatch(enrollments);
    }

    private Enrollment getEnrollmentEntityById(Long id) {
        return enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with id: " + id));
    }

    // --- PRIVATE HELPER METHODS FOR RESILIENCE AND ENRICHMENT ---

    private UserProfileDto safelyGetUserProfile(Long userId) {
        try {
            UserProfileDto profile = userServiceClient.getUserProfileById(userId);
            if (profile == null) {
                throw new ResourceNotFoundException("User profile not found for ID: " + userId);
            }
            return profile;
        } catch (Exception e) {
            log.error("Failed to fetch user profile for ID {}: {}", userId, e.getMessage());
            throw new ServiceUnavailableException("User service is temporarily unavailable. Please try again later.");
        }
    }

    private Boolean safelyCheckPayment(Long userId,
                                       com.javadev.common_library.enums.AcademicLevel academicLevel,
                                       Semester semester) {
        try {
            return paymentServiceClient.hasActivePayment(userId, academicLevel, semester).block();
        } catch (Exception e) {
            log.error("Failed to check payment status for user {}: {}", userId, e.getMessage());
            throw new ServiceUnavailableException("Payment service is temporarily unavailable. Please try again later.");
        }
    }

    private List<CourseBasicDto> safelyGetCoursesByIds(Set<Long> courseIds) {
        try {
            return courseServiceClient.getCoursesByIds(courseIds);
        } catch (Exception e) {
            log.error("Failed to fetch courses by IDs {}: {}", courseIds, e.getMessage());
            return Collections.emptyList();
        }
    }

    /**
     * Checks whether the student has completed the required prerequisites.
     * Returns a system-generated comment if prerequisites are missing or if
     * prerequisite check is unavailable.
     */
    private String checkPrerequisites(Long userId, Long courseId) {
        try {
            Set<Long> requiredIds = courseServiceClient.getPrerequisiteIdsForCourse(courseId);

            if (requiredIds == null || requiredIds.isEmpty()) {
                return null; // No prerequisites required
            }

            Set<Long> completedIds = enrollmentRepository.findAllCompletedCourseIdsByUserId(userId);
            if (!completedIds.containsAll(requiredIds)) {
                log.warn("Student {} is requesting course {} but is missing prerequisites.", userId, courseId);
                return "System Flag: Missing recommended prerequisites.";
            }

            return null; // All prerequisites satisfied
        } catch (Exception e) {
            log.warn("Failed to fetch prerequisites for course {}: {}", courseId, e.getMessage());
            return "PREREQ_CHECK_UNAVAILABLE";
        }
    }

    private EnrollmentResponseDto enrich(Enrollment enrollment) {
        try {
            UserProfileDto userProfile = userServiceClient.getUserProfileById(enrollment.getUserId());
            CourseBasicDto courseInfo = courseServiceClient.getCourseById(enrollment.getCourseId());

            EnrollmentResponseDto dto = enrollmentMapper.toDto(enrollment);
            dto.setUser(userProfile);
            dto.setCourse(courseInfo);
            return dto;
        } catch (Exception e) {
            log.error("Failed to enrich single enrollment for ID {}: {}", enrollment.getId(), e.getMessage());
            return enrollmentMapper.toDto(enrollment);
        }
    }

    private List<EnrollmentResponseDto> enrichBatch(List<Enrollment> enrollments) {
        if (enrollments.isEmpty()) {
            return Collections.emptyList();
        }

        try {
            Set<Long> userIds = enrollments.stream().map(Enrollment::getUserId).collect(Collectors.toSet());
            Set<Long> courseIds = enrollments.stream().map(Enrollment::getCourseId).collect(Collectors.toSet());

            Map<Long, UserProfileDto> userMap = userServiceClient.getUsersByIds(userIds).stream()
                    .collect(Collectors.toMap(UserProfileDto::getUserId, Function.identity()));

            Map<Long, CourseBasicDto> courseMap = courseServiceClient.getCoursesByIds(courseIds).stream()
                    .collect(Collectors.toMap(CourseBasicDto::getId, Function.identity()));

            return enrollments.stream().map(enrollment -> {
                EnrollmentResponseDto dto = enrollmentMapper.toDto(enrollment);
                dto.setUser(userMap.get(enrollment.getUserId()));
                dto.setCourse(courseMap.get(enrollment.getCourseId()));
                return dto;
            }).collect(Collectors.toList());
        } catch (Exception e) {
            log.error("Failed to enrich enrollments batch: {}", e.getMessage());
            return enrollments.stream()
                    .map(enrollmentMapper::toDto)
                    .collect(Collectors.toList());
        }
    }
}
