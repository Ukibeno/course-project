package com.javadev.enrollmentservice.client;

import com.javadev.enrollmentservice.dto.CourseBasicDto;
import com.javadev.enrollmentservice.dto.CoursePrerequisitesDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Set;

/**
 * Client for communicating with the Course Service
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class CourseServiceClient {

    private final WebClient.Builder webClientBuilder;


    /**
     * Get prerequisite IDs for a specific course
     *
     * @param courseId The course ID
     * @return Set of prerequisite course IDs
     */
    public Set<Long> getPrerequisiteIdsForCourse(Long courseId) {
        log.info("Fetching prerequisites for course ID: {}", courseId);

        try {
            CoursePrerequisitesDto response = webClientBuilder.build()
                    .get()
                    .uri("lb://course-service/internal/courses/{courseId}/prerequisites", courseId)
                    .retrieve()
                    .bodyToMono(CoursePrerequisitesDto.class)
                    .block();

            Set<Long> prerequisiteIds = response != null ? response.getPrerequisiteIds() : Set.of();
            log.debug("Found {} prerequisites for course {}", prerequisiteIds.size(), courseId);

            return prerequisiteIds;

        } catch (Exception e) {
            log.error("Error fetching prerequisites for course {}: {}", courseId, e.getMessage(), e);
            throw new RuntimeException("Failed to fetch course prerequisites", e);
        }
    }

    public List<CourseBasicDto> getCoursesByIds(Set<Long> courseIds) {
        log.info("Fetching {} courses by IDs", courseIds.size());
        log.debug("Course IDs: {}", courseIds);

        try {
            List<CourseBasicDto> courses = webClientBuilder.build()
                    .post()
                    .uri( "lb://course-service/internal/courses/batch")
                    .bodyValue(courseIds)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<CourseBasicDto>>() {
                    })
                    .block();

            if (courses == null) {
                courses = List.of();
            }

            log.debug("Successfully fetched {} courses", courses.size());
            return courses;

        } catch (Exception e) {
            log.error("Error fetching courses by IDs {}: {}", courseIds, e.getMessage(), e);
            throw new RuntimeException("Failed to fetch courses", e);
        }
    }

    /**
     * Get a single course by ID
     *
     * @param courseId The course ID
     * @return CourseBasicDto
     */
    public CourseBasicDto getCourseById(Long courseId) {
        log.info("Fetching course with ID: {}", courseId);

        try {
            CourseBasicDto course = webClientBuilder.build()
                    .get()
                    .uri("lb://course-service/internal/courses/{courseId}", courseId)
                    .retrieve()
                    .bodyToMono(CourseBasicDto.class)
                    .block();

            log.debug("Successfully fetched course: {}", course != null ? course.getCourseCode() : "null");
            return course;

        } catch (Exception e) {
            log.error("Error fetching course with ID {}: {}", courseId, e.getMessage(), e);
            throw new RuntimeException("Failed to fetch course", e);
        }
    }

    /**
     * Validate that all provided course IDs exist
     *
     * @param courseIds Set of course IDs to validate
     * @return true if all courses exist, false otherwise
     */
    public boolean validateCoursesExist(Set<Long> courseIds) {
        log.info("Validating existence of {} courses", courseIds.size());

        try {
            Boolean result = webClientBuilder.build()
                    .post()
                    .uri( "lb://course-service/internal/courses/validate")
                    .bodyValue(courseIds)
                    .retrieve()
                    .bodyToMono(Boolean.class)
                    .block();

            boolean allExist = Boolean.TRUE.equals(result);
            log.debug("Course validation result: {}", allExist);

            return allExist;

        } catch (Exception e) {
            log.error("Error validating courses {}: {}", courseIds, e.getMessage(), e);
            return false; // Assume false if validation fails
        }
    }
}