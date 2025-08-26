package com.javadev.enrollmentservice.dto;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.util.Set;
@Getter
@Setter
public class CoursePrerequisitesDto {
    private Long courseId;
    private Set<Long> prerequisiteIds;
}
