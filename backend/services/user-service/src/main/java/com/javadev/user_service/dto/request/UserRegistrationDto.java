package com.javadev.user_service.dto.request;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import com.javadev.common_library.enums.UserRole;
import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserRegistrationDto {
    @NotBlank(message = "Username cannot be empty")
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    private String username;
    @NotBlank(message = "Email cannot be empty")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password cannot be empty")
    @Size(min = 8, message = "Password must be at least 8 characters long")
    private String password;

    @NotBlank(message = "FirstName cannot be empty")
    private String firstName;

    @NotBlank(message = "LastName cannot be empty")
    private String lastName;

    @NotBlank(message = "MatriculationNumber cannot be empty")
    private String matriculationNumber;

    private Semester semester;

    @NotNull(message = "AcademicLevel cannot be empty") // <-- CORRECTED: Use NotNull for enums
    private AcademicLevel academicLevel; // Optional, applies to students

    @Pattern(regexp = "^(20\\d{2})-(20\\d{2})$", message = "Academic year must be in YYYY-YYYY format, e.g., 2024-2025")
    private String currentAcademicYear;

}