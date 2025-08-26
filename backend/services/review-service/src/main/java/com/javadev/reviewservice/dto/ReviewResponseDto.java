package com.javadev.reviewservice.dto;


import lombok.Data;
import java.time.LocalDateTime;
@Data
public class ReviewResponseDto {
    private Long id;
    private Long userId;
    private Long courseId;             // Missing: Course ID (needed for enrichment)
    private UserProfileDto student;
    private CourseDto course;
    private int rating;
    private String comment;
}