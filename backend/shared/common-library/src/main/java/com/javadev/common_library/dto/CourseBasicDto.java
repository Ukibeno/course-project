package com.javadev.common_library.dto;

import com.javadev.common_library.enums.CourseType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Basic course information DTO, often used for inter-service communication")
public class CourseBasicDto {

    @Schema(description = "Unique identifier of the course", example = "101")
    private String courseId; // Assuming course ID is a String like 'COMP101'

    @Schema(description = "The code for the course", example = "COMP101")
    private String courseCode;

    @Schema(description = "The title of the course", example = "Introduction to Programming")
    private String title;

    @Schema(description = "The number of academic credits for the course", example = "3")
    private Integer credits;

    @Schema(description = "The type of the course", example = "CORE")
    private CourseType courseType;
}