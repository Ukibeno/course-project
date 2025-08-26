package com.javadev.paymentservice.controller;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import com.javadev.paymentservice.dto.PaymentStatusDto;
import com.javadev.paymentservice.enums.PaymentStatus;
import com.javadev.paymentservice.repository.PaymentRepository;
import com.javadev.paymentservice.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/internal/payments")
@RequiredArgsConstructor
@Slf4j
public class PaymentInternalController {

    private final PaymentService paymentService;

    @GetMapping("/status-check")
    public ResponseEntity<Boolean> hasActivePaymentForSession(
            @RequestParam Long userId,
            @RequestParam AcademicLevel academicLevel,
            @RequestParam Semester semester) {
        log.info("Internal request: Checking payment status for user {}, level {}, semester {}", userId, academicLevel, semester);
        boolean hasPaid = paymentService.hasActivePaymentForSession(userId, academicLevel, semester);
        return ResponseEntity.ok(hasPaid);
    }
}
