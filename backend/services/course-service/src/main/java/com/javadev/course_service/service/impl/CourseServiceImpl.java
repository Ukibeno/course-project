package com.javadev.course_service.service.impl;

// 1. The import for UserServiceClient is no longer needed and has been removed.
// import com.javadev.course_service.client.UserServiceClient;
import com.javadev.course_service.dto.request.CourseRequestDto;
import com.javadev.course_service.dto.response.CoursePrerequisitesDto;
import com.javadev.course_service.dto.response.CourseResponseDto;
import com.javadev.course_service.exception.CourseCodeAlreadyExistsException;
import com.javadev.course_service.exception.ResourceNotFoundException;
import com.javadev.course_service.mapper.CourseMapper;
import com.javadev.course_service.model.Course;
import com.javadev.course_service.repository.CourseRepository;
import com.javadev.course_service.service.CourseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final CourseMapper courseMapper;

    @Override
    @Transactional
    public CourseResponseDto createCourse(CourseRequestDto requestDTO) {
        log.info("Attempting to create course with code: {}", requestDTO.getCourseCode());
        if (courseRepository.existsByCourseCode(requestDTO.getCourseCode())) {
            throw new CourseCodeAlreadyExistsException("A course with code '" + requestDTO.getCourseCode() + "' already exists.");
        }
        Course course = courseMapper.toEntity(requestDTO);
        updatePrerequisites(course, requestDTO.getPrerequisiteIds());
        Course savedCourse = courseRepository.save(course);
        log.info("Course created successfully with ID: {}", savedCourse.getId());
        return enrichCourseResponse(savedCourse);
    }

    @Override
    @Transactional(readOnly = true)
    public CourseResponseDto getCourseById(Long courseId) {
        log.info("Fetching course with ID: {}",courseId);
        Course course = findCourseById(courseId);
        return enrichCourseResponse(course);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseResponseDto> getAllCourses() {
        List<Course> courses = courseRepository.findAll();
        return courses.stream()
                .map(courseMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CourseResponseDto updateCourse(Long courseId, CourseRequestDto requestDTO) {
        log.info("Attempting to update course with ID: {}", courseId);
        Course existingCourse = findCourseById(courseId);
        if (!Objects.equals(existingCourse.getCourseCode(), requestDTO.getCourseCode()) &&
                courseRepository.existsByCourseCode(requestDTO.getCourseCode())) {
            throw new CourseCodeAlreadyExistsException("A course with code '" + requestDTO.getCourseCode() + "' already exists.");
        }
        courseMapper.updateEntityFromDto(requestDTO, existingCourse);
        updatePrerequisites(existingCourse, requestDTO.getPrerequisiteIds());
        Course updatedCourse = courseRepository.save(existingCourse);
        log.info("Course with ID: {} updated successfully.", courseId);
        return enrichCourseResponse(updatedCourse);
    }

    @Override
    @Transactional
    public void deleteCourse(Long courseId) {
        log.info("Attempting to delete course with ID: {}", courseId);
        if (!courseRepository.existsById(courseId)) {
            throw new ResourceNotFoundException("Course not found with id: " + courseId);
        }
        courseRepository.deleteById(courseId);
        log.info("Course with ID: {} deleted successfully.", courseId);
    }

    // --- Private Helper Methods ---

    private Course findCourseById(Long courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));
    }

    private void updatePrerequisites(Course course, Set<Long> prerequisiteIds) {
        if (prerequisiteIds == null || prerequisiteIds.isEmpty()) {
            course.getPrerequisites().clear();
            return;
        }
        List<Course> prerequisites = courseRepository.findByIdIn(prerequisiteIds);
        if (prerequisites.size() != prerequisiteIds.size()) {
            throw new ResourceNotFoundException("One or more prerequisite courses not found.");
        }
        course.setPrerequisites(new HashSet<>(prerequisites));
    }

    /**
     * 3. This method is now corrected and simplified.
     * It no longer makes a network call to the user-service.
     */
    private CourseResponseDto enrichCourseResponse(Course course) {
        // The entire block for fetching user data has been removed.
        return courseMapper.toResponseDTO(course);
    }

    @Override
    @Transactional(readOnly = true)
    public CoursePrerequisitesDto getPrerequisitesForCourse(Long courseId) {
        log.info("Fetching prerequisites for internal request for courseId: {}", courseId);

        // Use a custom repository method to fetch only prerequisite IDs
        Set<Long> prerequisiteIds = courseRepository.findPrerequisiteIdsByCourseId(courseId);

        return new CoursePrerequisitesDto(courseId, prerequisiteIds);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseResponseDto> getCoursesByIds(Set<Long> courseIds) {
        log.info("Fetching courses for IDs: {}", courseIds);

        if (courseIds == null || courseIds.isEmpty()) {
            return List.of();
        }

        List<Course> courses = courseRepository.findByIdIn(courseIds);

        if (courses.size() != courseIds.size()) {
            log.warn("Not all requested courses found. Requested: {}, Found: {}",
                    courseIds.size(), courses.size());
        }

        return courses.stream()
                .map(courseMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean doCoursesExist(Set<Long> courseIds) {
        log.info("Validating existence of courses: {}", courseIds);

        if (courseIds == null || courseIds.isEmpty()) {
            return true;
        }

        long existingCount = courseRepository.countByIdIn(courseIds);
        boolean allExist = existingCount == courseIds.size();

        log.debug("Course validation - Requested: {}, Existing: {}, All exist: {}",
                courseIds.size(), existingCount, allExist);

        return allExist;
    }

}