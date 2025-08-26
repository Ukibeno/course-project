//package com.javadev.course_service.dto.response;
//
//import com.fasterxml.jackson.annotation.JsonInclude;
//import com.javadev.course_service.enums.AcademicLevel;
//import io.swagger.v3.oas.annotations.media.Schema;
//import lombok.*;
//
//@Getter
//@Setter
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//@JsonInclude(JsonInclude.Include.NON_NULL)
//public class UserProfileDto {
//    private Long userId;
//
//    @Schema(description = "User's email address", example = "john.doe@example.com")
//    private String email;
//
//    @Schema(description = "User's first name", example = "John")
//    private String firstName;
//
//    @Schema(description = "User's last name", example = "Doe")
//    private String lastName;
//
//}