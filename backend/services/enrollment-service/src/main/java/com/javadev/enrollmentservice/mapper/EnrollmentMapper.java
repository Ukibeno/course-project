package com.javadev.enrollmentservice.mapper;

import com.javadev.enrollmentservice.dto.response.EnrollmentResponseDto;
import com.javadev.enrollmentservice.model.Enrollment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface EnrollmentMapper {
    @Mapping(target = "user", ignore = true) // Will be set manually by the EnrichmentService
    @Mapping(target = "course", ignore = true)  // Will be set manually by the EnrichmentService
    EnrollmentResponseDto toDto(Enrollment enrollment);
}