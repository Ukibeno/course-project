package com.javadev.enrollmentservice.dto;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import com.javadev.enrollmentservice.enums.Grade;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CourseBasicDto {
    private Long id;
    private String courseCode;
    private String title;
    private String department;
    private AcademicLevel academicLevel;
    private Semester semester;
    private Grade grade;
}