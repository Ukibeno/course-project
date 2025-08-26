package com.javadev.enrollmentservice.dto.request;

import com.javadev.enrollmentservice.enums.Grade;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GradeRequestDto {
    @NotNull(message = "Grade cannot be null.")
    private Grade grade;
}

