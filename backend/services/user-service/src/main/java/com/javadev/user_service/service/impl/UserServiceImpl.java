package com.javadev.user_service.service.impl;

import com.javadev.common_library.enums.UserRole;
import com.javadev.common_library.exceptions.BusinessException;
import com.javadev.common_library.exceptions.ResourceNotFoundException;
import com.javadev.common_library.utils.ValidationUtils;
import com.javadev.user_service.dto.request.AdminUserCreateRequestDto;
import com.javadev.user_service.dto.request.PasswordChangeDto;
import com.javadev.user_service.dto.request.UpdateUserProfileRequestDto;
import com.javadev.user_service.dto.response.UserProfileDto;
import com.javadev.user_service.exception.EmailAlreadyExistsException;
import com.javadev.user_service.exception.InvalidCredentialsException;
import com.javadev.user_service.exception.UserNotFoundException;
import com.javadev.user_service.exception.UsernameAlreadyExistsException;
import com.javadev.user_service.mapper.UserMapper;
import com.javadev.user_service.model.User;
import com.javadev.user_service.repository.UserRepository;
import com.javadev.user_service.service.UserService;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public UserProfileDto getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));
        return userMapper.toDto(user);
    }

    @Transactional
    public UserProfileDto updateUserProfile(Long userId, UserProfileDto userProfileDto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));

        // Business rule: Prevent direct change of immutable fields via this endpoint
        if (!user.getUsername().equals(userProfileDto.getUsername()) ||
                !user.getEmail().equals(userProfileDto.getEmail())){
            throw new BusinessException("Username, email, and role cannot be changed via this profile update endpoint.");
        }

        user.setFirstName(userProfileDto.getFirstName());
        user.setLastName(userProfileDto.getLastName());
        user.setAcademicLevel(userProfileDto.getAcademicLevel());
        user.setCurrentAcademicYear(userProfileDto.getCurrentAcademicYear());

        // Additional validation specific to students
        if (user.getRole().isStudent()) { // Assuming UserRole has an isStudent() helper
            if (!ValidationUtils.isNotNullOrEmpty(userProfileDto.getMatriculationNumber())) {
                throw new BusinessException("Matriculation number is required for students.");
            }
            if (userProfileDto.getAcademicLevel() == null) {
                throw new BusinessException("Academic level is required for students.");
            }
            if (!ValidationUtils.isValidAcademicYearFormat(userProfileDto.getCurrentAcademicYear())) {
                throw new BusinessException("Current academic year must be in YYYY-YYYY format for students.");
            }
            user.setMatriculationNumber(userProfileDto.getMatriculationNumber());
        } else {
            user.setMatriculationNumber(null); // Clear if not a student
            user.setAcademicLevel(null);
            user.setCurrentAcademicYear(null);
        }

        User updatedUser = userRepository.save(user);
        // Publish an event for other services to react to profile updates
        log.info("User profile updated for ID: {}", userId);
        return userMapper.toDto(updatedUser);
    }

    @Transactional
    public UserProfileDto createAdminUser(AdminUserCreateRequestDto requestDto) {
        // 1. Validate that username and email are unique
        if (userRepository.existsByUsername(requestDto.getUsername())) {
            throw new UsernameAlreadyExistsException("Username '" + requestDto.getUsername() + "' is already taken.");
        }
        if (userRepository.existsByEmail(requestDto.getEmail())) {
            throw new EmailAlreadyExistsException("Email '" + requestDto.getEmail() + "' is already in use.");
        }

        // 2. Build the new User entity
        User adminUser = User.builder()
                .username(requestDto.getUsername())
                .email(requestDto.getEmail())
                .password(passwordEncoder.encode(requestDto.getPassword()))
                .firstName(requestDto.getFirstName())
                .lastName(requestDto.getLastName())
                .role(UserRole.ADMIN) // Explicitly set the role to ADMIN
                .build();

        // 3. Save the new user to the database
        User savedAdmin = userRepository.save(adminUser);

        // 4. Map the entity to a DTO and return it
        return userMapper.toDto(savedAdmin);
    }
    @Transactional
    public void changePassword(Long userId, PasswordChangeDto passwordChangeDto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));

        if (!passwordEncoder.matches(passwordChangeDto.getOldPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Old password does not match.");
        }
        if (!ValidationUtils.isStrongPassword(passwordChangeDto.getNewPassword())) {
            throw new com.javadev.common_library.exceptions.ValidationException("New password does not meet complexity requirements.");
        }
        if (passwordChangeDto.getOldPassword().equals(passwordChangeDto.getNewPassword())) {
            throw new com.javadev.common_library.exceptions.ValidationException("New password cannot be the same as the old password.");
        }

        user.setPassword(passwordEncoder.encode(passwordChangeDto.getNewPassword()));
        userRepository.save(user);
        log.info("Password changed for user ID: {}", userId);
    }

    @Transactional(readOnly = true)
    public Page<UserProfileDto> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(userMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<UserProfileDto> getAllStudents() {
        List<User> studentList = userRepository.findByRole(UserRole.STUDENT);
        return studentList.stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional // Ensures the entire method is a single database transaction
    public UserProfileDto updateStudentAcademics(Long userId, UpdateUserProfileRequestDto updateRequest) {
        // 1. Find the user by ID or throw an exception
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        // 3. Update the user entity with data from the DTO
        user.setAcademicLevel(updateRequest.getAcademicLevel());
        user.setSemester(updateRequest.getSemester());
        user.setCurrentAcademicYear(updateRequest.getCurrentAcademicYear());
        // The 'updatedAt' field should be handled automatically by a @PreUpdate annotation in the User entity

        // 4. Save the updated user back to the database
        User savedUser = userRepository.save(user);

        // 5. Map the updated entity back to a DTO and return it
        return userMapper.toDto(savedUser);
    }
    @Override
    @Transactional(readOnly = true)
    public UserProfileDto getStudentByMatriculationNumber(String matriculationNumber) {
        Optional<User> student = userRepository.findByMatriculationNumber(matriculationNumber);
        if (student.isEmpty()) {
            throw new ResourceNotFoundException("Student not found with matriculation number: " + matriculationNumber);
        }
        return userMapper.toDto(student.get());
    }

    @Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));
        userRepository.delete(user);
        log.info("User with ID {} deleted.", userId);
    }

    @Override
    public UserProfileDto findUserProfileById(Long userId) {
        return userRepository.findById(userId)
                .map(userMapper::toDto)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
    }

    @Override
    public List<UserProfileDto> findUsersByIds(List<Long> userIds) {
        return userRepository.findAllById(userIds).stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());
    }

}
