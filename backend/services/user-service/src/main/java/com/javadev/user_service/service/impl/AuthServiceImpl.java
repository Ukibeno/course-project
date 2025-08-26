package com.javadev.user_service.service.impl;

import com.javadev.common_library.enums.UserRole;
import com.javadev.security_library.jwt.JwtService;
import com.javadev.security_library.models.UserPrincipal;
import com.javadev.user_service.dto.request.LoginRequestDto;
import com.javadev.user_service.dto.request.RefreshTokenDto;
import com.javadev.user_service.dto.request.UserRegistrationDto;
import com.javadev.user_service.dto.response.AuthResponseDto;
import com.javadev.user_service.exception.*;
import com.javadev.user_service.mapper.UserMapper;
import com.javadev.user_service.model.RefreshToken;
import com.javadev.user_service.model.User;
import com.javadev.user_service.repository.RefreshTokenRepository;
import com.javadev.user_service.repository.UserRepository;
import com.javadev.user_service.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserMapper userMapper; // <-- 2. INJECT THE MAPPER


    @Override
    @Transactional
    public AuthResponseDto registerUser(UserRegistrationDto dto) {
        validateUniqueEmailAndUsername(dto.getEmail(), dto.getUsername(), dto.getMatriculationNumber());

        User user = userMapper.toEntity(dto);
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setRole(UserRole.STUDENT);

        User savedUser = userRepository.save(user);
        return buildTokenResponse(savedUser);
    }

    @Override
    @Transactional
    public AuthResponseDto authenticateUser(LoginRequestDto loginRequest) {
        User user = findUserByIdentifier(loginRequest.getUsernameOrEmailOrMatricNo());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        user.getUsername(),
                        loginRequest.getPassword()
                )
        );
        refreshTokenRepository.deleteByUser(user);
        return buildTokenResponse(user);
    }

    private User findUserByIdentifier(String identifier) {
        return userRepository.findByUsernameOrEmail(identifier, identifier)
                .or(() -> userRepository.findByMatriculationNumber(identifier))
                .orElseThrow(() -> new InvalidCredentialsException("Invalid credentials."));
    }
    @Override
    @Transactional
    public AuthResponseDto refreshAccessToken(RefreshTokenDto dto) {
        return refreshTokenRepository.findByToken(dto.getRefreshToken())
                .map(refreshToken -> {
                    if (refreshToken.getExpiryDate().isBefore(Instant.now())) {
                        refreshTokenRepository.delete(refreshToken);
                        throw new TokenExpiredException("Refresh token has expired.");
                    }

                    User user = refreshToken.getUser();
                    String newAccessToken = jwtService.generateToken(buildPrincipal(user));
                    String newRefreshToken = jwtService.generateRefreshToken(user.getUsername());

                    refreshToken.setToken(newRefreshToken);
                    refreshToken.setExpiryDate(Instant.now().plusSeconds(jwtService.getRefreshTokenExpiration()));
                    refreshTokenRepository.save(refreshToken);

                    return AuthResponseDto.builder()
                            .accessToken(newAccessToken)
                            .refreshToken(newRefreshToken)
                            .build();
                })
                .orElseThrow(() -> new InvalidTokenException("Invalid refresh token."));
    }

    private void validateUniqueEmailAndUsername(String email, String username, String matriculationNumber) {
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException("Email address is already in use!");
        }
        if (userRepository.existsByUsername(username)) {
            throw new UsernameAlreadyExistsException("Username is already taken!");
        }
        if (userRepository.findByMatriculationNumber(matriculationNumber).isPresent()) {
            throw new MatricNoAlreadyExistsException("Matriculation number already exists.");
        }


    }

    private AuthResponseDto buildTokenResponse(User user) {
        UserPrincipal principal = buildPrincipal(user);
        String accessToken = jwtService.generateToken(principal);
        String refreshToken = jwtService.generateRefreshToken(user.getUsername());
        long expiresIn = jwtService.getJwtExpiration(); // <-- ADDED: Get access token expiration

        RefreshToken refreshTokenEntity = RefreshToken.builder()
                .user(user)
                .token(refreshToken)
                .expiryDate(Instant.now().plusSeconds(jwtService.getRefreshTokenExpiration()))
                .build();
        refreshTokenRepository.save(refreshTokenEntity);

        return AuthResponseDto.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer") // <-- The value is set here
                .expiresIn(expiresIn)
                .build();
    }



    private UserPrincipal buildPrincipal(User user) {
        return UserPrincipal.create(
                user.getId(),
                user.getUsername(),
                user.getPassword(),
                user.getEmail(),
                user.getMatriculationNumber(),
                user.getRole()
        );
    }
}
