package com.javadev.user_service.service;


import com.javadev.user_service.dto.request.LoginRequestDto;
import com.javadev.user_service.dto.request.RefreshTokenDto;
import com.javadev.user_service.dto.request.UserRegistrationDto;
import com.javadev.user_service.dto.response.AuthResponseDto;

public interface AuthService {
    AuthResponseDto registerUser(UserRegistrationDto registrationDto);
    AuthResponseDto authenticateUser(LoginRequestDto loginRequest);

    AuthResponseDto refreshAccessToken(RefreshTokenDto refreshTokenDto);

}
