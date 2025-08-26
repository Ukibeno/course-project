//package com.javadev.enrollmentservice.service;
//
//import com.javadev.enrollmentservice.client.CourseServiceClient;
//import com.javadev.enrollmentservice.client.UserServiceClient;
//import com.javadev.enrollmentservice.dto.UserProfileDto;
//import com.javadev.enrollmentservice.dto.CourseBasicDto;
//import com.javadev.enrollmentservice.dto.response.EnrollmentResponseDto;
//import com.javadev.enrollmentservice.mapper.EnrollmentMapper;
//import com.javadev.enrollmentservice.model.Enrollment;
//import lombok.RequiredArgsConstructor;
//import org.springframework.stereotype.Service;
//
//import java.util.List;
//import java.util.stream.Collectors;
//
//@Service
//@RequiredArgsConstructor
//public class EnrichmentService {
//
//    private final UserServiceClient userServiceClient;
//    private final CourseServiceClient courseServiceClient;
//    private final EnrollmentMapper enrollmentMapper;
//
//    public List<EnrollmentResponseDto> enrichEnrollmentList(List<Enrollment> enrollments) {
//        return enrollments.stream()
//                .map(enrollment -> {
//                    UserProfileDto userProfileDto = userServiceClient.getUserProfileById(enrollment.getUserId());
//                    CourseBasicDto courseBasicDto = courseServiceClient.getCourseById(enrollment.getCourseId());
//
//                    EnrollmentResponseDto dto = enrollmentMapper.toDto(enrollment);
//                    dto.setUser(userProfileDto);
//                    dto.setCourse(courseBasicDto);
//
//                    return dto;
//                })
//                .collect(Collectors.toList());
//    }
//
//    public EnrollmentResponseDto enrichEnrollmentResponse(EnrollmentResponseDto dto, Long userId, Long courseId) {
//        // Corrected to make explicit blocking calls
//        UserProfileDto userProfileDto = userServiceClient.getUserProfileById(userId);
//        CourseBasicDto courseBasicDto = courseServiceClient.getCourseById(courseId);
//
//        dto.setUser(userProfileDto);
//        dto.setCourse(courseBasicDto);
//
//        return dto;
//    }
//}