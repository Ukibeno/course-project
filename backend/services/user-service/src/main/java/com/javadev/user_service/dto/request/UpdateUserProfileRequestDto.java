package com.javadev.user_service.dto.request;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserProfileRequestDto {
    @NotNull(message = "Academic level cannot be null")
    private AcademicLevel academicLevel;

    @NotNull(message = "Semester cannot be null")
    private Semester semester;

    // This field is optional, so no NotNull validation
    private String currentAcademicYear;
}
