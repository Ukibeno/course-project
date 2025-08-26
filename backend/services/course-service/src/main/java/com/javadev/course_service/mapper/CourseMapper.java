package com.javadev.course_service.mapper;

import com.javadev.course_service.dto.request.CourseRequestDto;
import com.javadev.course_service.dto.response.CourseBasicResponseDto;
import com.javadev.course_service.dto.response.CourseResponseDto;
import com.javadev.course_service.model.Course;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface CourseMapper {
    // Ignores 'prerequisites' because it will be handled manually in the service layer
    @Mapping(target = "prerequisites", ignore = true)
    Course toEntity(CourseRequestDto requestDTO);

    // Maps a Course entity to the detailed response DTO
    CourseResponseDto toResponseDTO(Course course);

    // Maps a Course entity to the basic response DTO
    CourseBasicResponseDto toBasicResponseDTO(Course course);

    // Updates an existing Course entity from a request DTO
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "prerequisites", ignore = true) // Handled manually
    void updateEntityFromDto(CourseRequestDto requestDTO, @MappingTarget Course course);
}
