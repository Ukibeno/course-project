package com.javadev.paymentservice.dto;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import lombok.Data;

// DTO to hold the response from the user-service's internal endpoint
@Data
public class UserProfileDto {
    private Long userId;
    private String username;
    private String firstName;
    private String lastName;
    private String matriculationNumber;
    private String currentAcademicYear;
    private AcademicLevel academicLevel;
    private Semester semester;
}
