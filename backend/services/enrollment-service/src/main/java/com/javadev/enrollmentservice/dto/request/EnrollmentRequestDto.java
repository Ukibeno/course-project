package com.javadev.enrollmentservice.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EnrollmentRequestDto {
    @NotNull(message = "Course ID cannot be null")
    private Long courseId;
}