//package com.javadev.user_service.service;
//
//
//import com.javadev.common_library.utils.Constants;
//import jakarta.mail.MessagingException;
//import jakarta.mail.internet.MimeMessage;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.mail.javamail.JavaMailSender;
//import org.springframework.mail.javamail.MimeMessageHelper;
//import org.springframework.stereotype.Service;
//import org.thymeleaf.TemplateEngine;
//import org.thymeleaf.context.Context;
//
//@Service
//@RequiredArgsConstructor
//@Slf4j
//public class EmailService {
//
//    private final JavaMailSender mailSender;
//    private final TemplateEngine templateEngine;
//
//    @Value("${app.email.from:no-reply@localhost}")
//    private String fromEmail;
//
//    @Value("${app.base-url:http://localhost:8080}")
//    private String baseUrl;
//
//    public void sendEmailVerification(String to, String token) {
//        Context context = new Context();
//        context.setVariable("verificationLink", baseUrl + "/api/auth/verify-email?token=" + token);
//        String htmlContent = templateEngine.process("email-verification.html", context); // <-- CORRECTED PATH
//        sendHtmlEmail(to, "Verify Your Email Address", htmlContent);
//    }
//
//    public void sendPasswordResetEmail(String to, String token) {
//        Context context = new Context();
//        context.setVariable("Reset-Link", baseUrl + "/reset-password?token=" + token);
//        String htmlContent = templateEngine.process("password-reset.html", context); // <-- CORRECTED PATH
//        sendHtmlEmail(to, "Password Reset Request", htmlContent);
//    }
//
//    public void sendWelcomeEmail(String to, String firstName) {
//        Context context = new Context();
//        context.setVariable("firstName", firstName);
//        String htmlContent = templateEngine.process("welcome.html", context); // <-- CORRECTED PATH
//        sendHtmlEmail(to, "Welcome to the Student Course System!", htmlContent);
//    }
//
//    public void sendAccountLockedEmail(String to, String username) {
//        Context context = new Context();
//        context.setVariable("username", username);
//        String htmlContent = templateEngine.process("account-locked.html", context); // <-- CORRECTED PATH
//        sendHtmlEmail(to, "Your Account Has Been Locked", htmlContent);
//    }
//
//
//    private void sendHtmlEmail(String to, String subject, String htmlContent) {
//        try {
//            MimeMessage message = mailSender.createMimeMessage();
//            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
//            helper.setFrom(fromEmail);
//            helper.setTo(to);
//            helper.setSubject(subject);
//            helper.setText(htmlContent, true);
//
//            mailSender.send(message);
//            log.info("Email sent to {} with subject: '{}'", to, subject);
//        } catch (MessagingException e) {
//            log.error("Failed to send email to {}. Subject: '{}'. Error: {}", to, subject, e.getMessage(), e);
//
//        }
//    }
//}