package com.javadev.reviewservice.mapper;

import com.javadev.reviewservice.dto.ReviewResponseDto;
import com.javadev.reviewservice.model.Review;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ReviewMapper {
    @Mapping(target = "student", ignore = true)
    @Mapping(target = "course", ignore = true)
    ReviewResponseDto toDto(Review review);
}
