package com.javadev.course_service.controller;

import com.javadev.common_library.dto.ApiResponseWrapper;
import com.javadev.common_library.dto.PagedResponse;
import com.javadev.course_service.dto.request.CourseRequestDto;
import com.javadev.course_service.dto.response.CourseResponseDto;
import com.javadev.course_service.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/courses")
@RequiredArgsConstructor
@Tag(name = "Course Management", description = "APIs for creating, reading, updating, and deleting courses.")
@SecurityRequirement(name = "bearerAuth")
public class CourseController {

    private final CourseService courseService;

    @Operation(summary = "Create a new course", description = "Creates a new course in the system. Requires ADMIN role.")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<CourseResponseDto>> createCourse(
            @Valid @RequestBody CourseRequestDto requestDTO) {

        log.info("Creating new course with title: {}", requestDTO.getTitle());
        CourseResponseDto createdCourse = courseService.createCourse(requestDTO);

        return new ResponseEntity<>(
                ApiResponseWrapper.success("Course created successfully", createdCourse),
                HttpStatus.CREATED
        );
    }

    @Operation(summary = "Get a course by its ID", description = "Retrieves course details for a given ID. Accessible by ADMINs and STUDENTs.")
    @GetMapping("/{courseId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<CourseResponseDto>> getCourseById(@PathVariable Long courseId) {
        log.info("Retrieving course with ID: {}", courseId);
        CourseResponseDto course = courseService.getCourseById(courseId);
        return ResponseEntity.ok(ApiResponseWrapper.success("Course retrieved successfully", course));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<List<CourseResponseDto>>> getAllCourses() {
        log.info("Fetching all courses...");
        List<CourseResponseDto> courses = courseService.getAllCourses();
        log.info("Successfully retrieved {} courses", courses.size());
        return ResponseEntity.ok(
                ApiResponseWrapper.success("Courses retrieved successfully", courses)
        );
    }

    @Operation(summary = "Update an existing course", description = "Updates the details of an existing course by its ID. Requires ADMIN role.")
    @PutMapping("/{courseId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<CourseResponseDto>> updateCourse(
            @PathVariable Long courseId,
            @Valid @RequestBody CourseRequestDto requestDTO) {

        log.info("Updating course with ID: {}", courseId);
        CourseResponseDto updatedCourse = courseService.updateCourse(courseId, requestDTO);
        return ResponseEntity.ok(ApiResponseWrapper.success("Course updated successfully", updatedCourse));
    }

    @Operation(summary = "Delete a course", description = "Deletes a course from the system by its ID. Requires ADMIN role.")
    @DeleteMapping("/{courseId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<Void>> deleteCourse(@PathVariable Long courseId) {
        log.info("Deleting course with ID: {}", courseId);
        courseService.deleteCourse(courseId);
        return ResponseEntity.ok(ApiResponseWrapper.success("Course deleted successfully", null));
    }

    private boolean isValidSortField(String sortBy) {
        // Add your Course entity field names here
        return sortBy != null && sortBy.matches("^(id|title|description|credits|createdAt|updatedAt)$");
    }
}