package com.javadev.course_service.dto.request;


import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.course_service.enums.CourseType;
import com.javadev.course_service.enums.Semester;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.util.Set;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseRequestDto {

    @NotBlank(message = "Course code is mandatory")
    private String courseCode;

    @NotBlank(message = "Title is mandatory")
    private String title;

    private String description;

    @NotNull(message = "Credit unit is mandatory")
    @Positive(message = "Credit unit must be positive")
    private Integer creditUnit;

    @NotBlank(message = "Department is mandatory") // <-- ADDED FIELD with validation
    private String department;

    @NotNull(message = "Academic level is mandatory")
    private AcademicLevel academicLevel;

    @NotNull(message = "Semester is mandatory")
    private Semester semester;

    @NotNull(message = "Course type is mandatory")
    private CourseType courseType;

    private Set<Long> prerequisiteIds;
}