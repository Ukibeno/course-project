package com.javadev.user_service.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserProfileDto {
    @Schema(description = "Unique identifier of the user", example = "1")
    private Long userId;

    @Schema(description = "User's unique username", example = "johndoe")
    private String username;

    @Schema(description = "User's email address", example = "john.doe@example.com")
    private String email;

    @Schema(description = "User's first name", example = "John")
    private String firstName;

    @Schema(description = "User's last name", example = "Doe")
    private String lastName;

    @Schema(description = "Student's unique matriculation number (if applicable)", example = "123/ABC/22")
    private String matriculationNumber;

    @Schema(description = "Student's current academic level (if applicable)", example = "SENIOR")
    private AcademicLevel academicLevel;

    private Semester semester;

    @Schema(description = "Student's current academic year (if applicable), format YYYY-YYYY", example = "2024-2025")
    private String currentAcademicYear;
}
