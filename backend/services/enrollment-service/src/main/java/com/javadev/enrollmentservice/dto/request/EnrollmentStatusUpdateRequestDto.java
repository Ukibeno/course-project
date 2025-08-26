package com.javadev.enrollmentservice.dto.request;

import com.javadev.enrollmentservice.enums.EnrollmentStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EnrollmentStatusUpdateRequestDto {
    @NotNull(message = "Status cannot be null. Must be APPROVED or REJECTED.")
    private EnrollmentStatus status;
    private String Comment;
}