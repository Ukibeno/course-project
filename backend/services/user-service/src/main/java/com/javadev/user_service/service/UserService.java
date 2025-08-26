package com.javadev.user_service.service;

import com.javadev.user_service.dto.request.AdminUserCreateRequestDto;
import com.javadev.user_service.dto.request.PasswordChangeDto;
import com.javadev.user_service.dto.request.UpdateUserProfileRequestDto;
import com.javadev.user_service.dto.response.UserInternalDto;
import com.javadev.user_service.dto.response.UserProfileDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface UserService {
    UserProfileDto getUserProfile(Long userId);

    UserProfileDto createAdminUser(AdminUserCreateRequestDto requestDto);

    UserProfileDto updateUserProfile(Long userId, UserProfileDto userProfileDto);

    void changePassword(Long userId, PasswordChangeDto passwordChangeDto);

    UserProfileDto updateStudentAcademics(Long userId, UpdateUserProfileRequestDto updateRequest);


    Page<UserProfileDto> getAllUsers(Pageable pageable);

    List<UserProfileDto> getAllStudents();

    UserProfileDto getStudentByMatriculationNumber(String matriculationNumber); // <-- ADDED


    void deleteUser(Long userId);

    UserProfileDto findUserProfileById(Long userId);

    List<UserProfileDto> findUsersByIds(List<Long> userIds);
}
