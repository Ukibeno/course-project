package com.javadev.course_service.dto.response;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CourseBasicResponseDto {
    private Long id;
    private String courseCode;
    private String title;
    private String department;
    private AcademicLevel academicLevel;
    private Semester semester;
    private Integer creditUnit;
}
