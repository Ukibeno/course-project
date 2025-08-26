package com.javadev.user_service.mapper;

import com.javadev.user_service.dto.request.UserRegistrationDto;
import com.javadev.user_service.dto.response.UserProfileDto;
import com.javadev.user_service.model.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface UserMapper {

    UserMapper INSTANCE = Mappers.getMapper(UserMapper.class);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "role", ignore = true) // Role is set manually in the service
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    User toEntity(UserRegistrationDto registrationDto);

    @Mapping(source = "id", target = "userId") // <-- CORRECTED: Explicitly map id to userId
    UserProfileDto toDto(User user);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "username", ignore = true) // Username cannot be changed after registration
    @Mapping(target = "email", ignore = true) // Email change might require re-verification
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "role", ignore = true)
    @Mapping(target = "matriculationNumber", ignore = true) // Handle separately if changeable
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntityFromDto(UserProfileDto userResponseDto, @MappingTarget User user);
}
