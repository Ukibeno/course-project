package com.javadev.course_service.controller;

import com.javadev.course_service.dto.response.CoursePrerequisitesDto;
import com.javadev.course_service.dto.response.CourseResponseDto;
import com.javadev.course_service.service.CourseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

/**
 * Internal API controller for course-service.
 * This controller handles internal service-to-service communication.
 */
@RestController
@RequestMapping("/internal/courses")
@RequiredArgsConstructor
@Slf4j
public class CourseInternalController {

    private final CourseService courseService;

    @GetMapping("/{courseId}/prerequisites")
    public ResponseEntity<CoursePrerequisitesDto> getPrerequisitesForCourse(@PathVariable Long courseId) {
        log.info("Internal API: Fetching prerequisites for course ID: {}", courseId);

        try {
            CoursePrerequisitesDto prerequisites = courseService.getPrerequisitesForCourse(courseId);
            log.debug("Found {} prerequisites for course {}",
                    prerequisites.getPrerequisiteIds().size(), courseId);

            return ResponseEntity.ok(prerequisites);

        } catch (Exception e) {
            log.error("Error fetching prerequisites for course {}: {}", courseId, e.getMessage(), e);
            throw e; // Let the global exception handler deal with it
        }
    }

    @PostMapping("/batch")
    public ResponseEntity<List<CourseResponseDto>> getCoursesByIds(@RequestBody Set<Long> courseIds) {
        log.info("Internal API: Fetching courses for {} IDs", courseIds.size());
        log.debug("Course IDs requested: {}", courseIds);

        try {
            List<CourseResponseDto> courses = courseService.getCoursesByIds(courseIds);
            log.debug("Successfully fetched {} courses", courses.size());

            return ResponseEntity.ok(courses);

        } catch (Exception e) {
            log.error("Error fetching courses by IDs {}: {}", courseIds, e.getMessage(), e);
            throw e;
        }
    }

    @PostMapping("/validate")
    public ResponseEntity<Boolean> validateCoursesExist(@RequestBody Set<Long> courseIds) {
        log.info("Internal API: Validating existence of {} courses", courseIds.size());

        try {
            boolean allExist = courseService.doCoursesExist(courseIds);
            log.debug("Course validation result: {}", allExist);

            return ResponseEntity.ok(allExist);

        } catch (Exception e) {
            log.error("Error validating courses {}: {}", courseIds, e.getMessage(), e);
            throw e;
        }
    }
}