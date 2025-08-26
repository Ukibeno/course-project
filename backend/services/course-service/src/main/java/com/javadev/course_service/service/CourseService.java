package com.javadev.course_service.service;

import com.javadev.course_service.dto.request.CourseRequestDto;
import com.javadev.course_service.dto.response.CourseBasicResponseDto;
import com.javadev.course_service.dto.response.CoursePrerequisitesDto;
import com.javadev.course_service.dto.response.CourseResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Set;

public interface CourseService {
    CourseResponseDto createCourse(CourseRequestDto requestDTO);
    CourseResponseDto getCourseById(Long id);
    List<CourseResponseDto> getAllCourses();
    CourseResponseDto updateCourse(Long id, CourseRequestDto requestDTO);
    void deleteCourse(Long id);

    boolean doCoursesExist(Set<Long> courseIds);

    List<CourseResponseDto> getCoursesByIds(Set<Long> courseIds);

    CoursePrerequisitesDto getPrerequisitesForCourse(Long courseId); // <-- NEW METHOD

}
