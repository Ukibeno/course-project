package com.javadev.enrollmentservice.dto;


import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Grade;
import com.javadev.common_library.enums.Semester;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class FailedCourseDto {
    private Long courseId;
    private String courseCode;
    private String courseTitle;
    private AcademicLevel academicLevel;
    private Semester semester;
    private Grade grade;
}
