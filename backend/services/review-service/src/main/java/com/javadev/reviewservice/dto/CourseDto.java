package com.javadev.reviewservice.dto;
import lombok.Data;

@Data
public class CourseDto {
    private Long id;
    private String courseCode;
    private String title;
    private String department;
}
