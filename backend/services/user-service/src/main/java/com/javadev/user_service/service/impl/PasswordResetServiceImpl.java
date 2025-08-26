//package com.javadev.user_service.service.impl;
//
//
//import com.javadev.common_library.exceptions.ValidationException;
//import com.javadev.common_library.utils.Constants;
//import com.javadev.common_library.utils.ValidationUtils;
//
//import com.javadev.user_service.exception.TokenExpiredException;
//import com.javadev.user_service.model.EmailVerificationToken;
//import com.javadev.user_service.model.User;
//import com.javadev.user_service.repository.EmailVerificationTokenRepository;
//import com.javadev.user_service.repository.UserRepository;
//import com.javadev.user_service.service.EmailService;
//import com.javadev.user_service.service.PasswordResetService;
//import jakarta.transaction.Transactional;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
//import org.springframework.security.crypto.password.PasswordEncoder;
//import org.springframework.stereotype.Service;
//
//
//import java.time.Instant;
//import java.util.UUID;
//
//@Service
//@RequiredArgsConstructor
//@Slf4j
//public class PasswordResetServiceImpl implements PasswordResetService {
//
//    private final UserRepository userRepository;
//    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
//    private final EmailService emailService;
//    private final PasswordEncoder passwordEncoder;
//
//    @Transactional
//    @Override
//    public void generateAndSendPasswordResetToken(User user) {
//        emailVerificationTokenRepository.deleteByUser(user);
//
//        String tokenValue = UUID.randomUUID().toString();
//        EmailVerificationToken token = EmailVerificationToken.builder()
//                .token(tokenValue)
//                .user(user)
//                .expiryDate(Instant.now().plusSeconds(Constants.PASSWORD_RESET_EXPIRY_HOURS * 60 * 60))
//                .build();
//        emailVerificationTokenRepository.save(token);
//
//        emailService.sendPasswordResetEmail(user.getEmail(), tokenValue);
//        log.info("Password reset token generated and sent to user ID: {}", user.getId());
//    }
//
//
//    @Transactional
//    @Override
//    public void resetPassword(String tokenValue, String newPassword) {
//        if (!ValidationUtils.isStrongPassword(newPassword)) {
//            throw new ValidationException("New password does not meet complexity requirements.");
//        }
//
//        EmailVerificationToken token = emailVerificationTokenRepository.findByToken(tokenValue)
//                .orElseThrow(() -> new TokenExpiredException("Invalid password reset token."));
//
//        if (token.getExpiryDate().isBefore(Instant.now())) {
//            emailVerificationTokenRepository.delete(token);
//            throw new TokenExpiredException("Password reset token has expired. Please request a new one.");
//        }
//
//        User user = token.getUser();
//        user.setPassword(passwordEncoder.encode(newPassword));
//        userRepository.save(user);
//
//        emailVerificationTokenRepository.delete(token);
//        log.info("Password successfully reset for user ID: {}", user.getId());
//    }
//}
