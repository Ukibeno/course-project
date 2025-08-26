package com.javadev.enrollmentservice.dto;


import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import lombok.Data;

@Data
public class UserProfileDto {
    private Long userId;
    private String username;
    private String firstName;
    private String lastName;
    private String matriculationNumber;
    private AcademicLevel academicLevel;
    private Semester semester;
    private String currentAcademicYear;
}