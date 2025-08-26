package com.javadev.enrollmentservice.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.javadev.enrollmentservice.dto.CourseBasicDto;
import com.javadev.enrollmentservice.dto.UserProfileDto;
import com.javadev.enrollmentservice.enums.EnrollmentStatus;
import com.javadev.enrollmentservice.enums.Grade;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EnrollmentResponseDto {
    private Long id;
    private UserProfileDto user;
    private CourseBasicDto course;
    private EnrollmentStatus status;
    private Grade grade;
    private String Comment;
    private LocalDateTime enrolledAt;
}
