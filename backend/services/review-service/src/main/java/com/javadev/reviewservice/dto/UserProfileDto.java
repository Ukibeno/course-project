package com.javadev.reviewservice.dto;

import lombok.Data;

@Data
public class UserProfileDto {
    private Long userId;
    private String username;
    private String firstName;
    private String lastName;
    private String matriculationNumber;
}
