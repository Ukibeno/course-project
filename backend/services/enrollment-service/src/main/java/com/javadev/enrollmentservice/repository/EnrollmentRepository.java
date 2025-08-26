package com.javadev.enrollmentservice.repository;


import com.javadev.enrollmentservice.enums.EnrollmentStatus;
import com.javadev.enrollmentservice.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Set;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByUserIdOrderByEnrolledAtDesc(Long userId);
    List<Enrollment> findByStatus(EnrollmentStatus status);
    boolean existsByUserIdAndCourseIdAndStatusIn(Long userId, Long courseId, Set<EnrollmentStatus> statuses);

    List<Enrollment> findByUserIdAndStatus(Long userId, EnrollmentStatus status);

    boolean existsByUserIdAndStatus(Long userId, EnrollmentStatus status);

    @Query("SELECT e.courseId FROM Enrollment e WHERE e.userId = :userId AND e.grade IS NOT NULL AND e.grade != 'F'")
    Set<Long> findAllCompletedCourseIdsByUserId(Long userId);

    @Query("SELECT DISTINCT e.courseId FROM Enrollment e WHERE e.userId = :userId AND e.grade = 'F'")
    Set<Long> findFailedCourseIdsByUserId(Long userId);

}