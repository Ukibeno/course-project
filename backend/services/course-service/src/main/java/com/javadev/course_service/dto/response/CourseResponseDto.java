package com.javadev.course_service.dto.response;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.course_service.enums.CourseType;
import com.javadev.course_service.enums.Semester;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.Set;

@Getter
@Setter
public class CourseResponseDto {
    private Long id;
    private String courseCode;
    private String title;
    private String description;
    private Integer creditUnit;
    private AcademicLevel academicLevel;
    private Semester semester;
    private String department;
    private CourseType courseType;
    private Set<CourseBasicResponseDto> prerequisites;
}
