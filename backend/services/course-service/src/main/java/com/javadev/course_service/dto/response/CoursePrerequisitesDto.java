package com.javadev.course_service.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Set;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class CoursePrerequisitesDto {
    private Long courseId;
    private Set<Long> prerequisiteIds;
}
