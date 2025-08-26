package com.javadev.common_library.dto;

import com.javadev.common_library.enums.EnrollmentStatus;
import com.javadev.common_library.enums.Grade;
import com.javadev.common_library.enums.AcademicYear;
import com.javadev.common_library.enums.Semester;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Basic enrollment information DTO, often used for inter-service communication")
public class EnrollmentBasicDto {

    @Schema(description = "Unique identifier of the enrollment", example = "5001")
    private Long enrollmentId;

    @Schema(description = "ID of the student enrolled", example = "1")
    private Long StudentId;

    @Schema(description = "ID of the course enrolled in", example = "COMP101")
    private String courseId;

    @Schema(description = "The academic year of enrollment", example = "2024-2025")
    private String academicYear; // Or AcademicYear enum if you choose that

    @Schema(description = "The semester of enrollment", example = "FALL")
    private Semester semester;

    @Schema(description = "Current status of the enrollment", example = "PAID")
    private EnrollmentStatus status;

    @Schema(description = "The grade obtained in the course (if completed)", example = "A")
    private Grade grade;

    @Schema(description = "Timestamp when the enrollment was created")
    private LocalDateTime enrollmentDate;
}