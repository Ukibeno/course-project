package com.javadev.paymentservice.controller;

import com.javadev.common_library.dto.ApiResponseWrapper;
import com.javadev.common_library.exceptions.ResourceNotFoundException;
import com.javadev.paymentservice.dto.PaymentStatusDto;
import com.javadev.paymentservice.dto.response.PaymentInitiationResponseDto;
import com.javadev.paymentservice.dto.response.PaymentResponseDto;
import com.javadev.paymentservice.enums.PaymentStatus;
import com.javadev.paymentservice.model.Payment;
import com.javadev.paymentservice.repository.PaymentRepository;
import com.javadev.paymentservice.service.PaymentService;
import com.javadev.security_library.models.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final PaymentService paymentService;
    private final PaymentRepository paymentRepository;

    @PostMapping("/pay")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<PaymentInitiationResponseDto>> initiatePayment(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        // No request body is needed. The service gets all required info from the user-service.
        PaymentInitiationResponseDto response = paymentService.initiatePayment(currentUser);
        return ResponseEntity.ok(ApiResponseWrapper.success("Payment initiated. Please complete on the client.", response));
    }

    @GetMapping("/status/{paymentId}")
    public ResponseEntity<ApiResponseWrapper<PaymentStatusDto>> getPaymentStatus(@PathVariable String paymentId) {
            PaymentStatusDto status = paymentService.getPaymentStatus(paymentId);
            return ResponseEntity.ok(ApiResponseWrapper.success("Payment status retrieved successfully.", status));
    }

    @GetMapping("/enrollment-status")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<PaymentStatusDto>> getCurrentSessionPaymentStatus(
            @AuthenticationPrincipal UserPrincipal currentUser) {

            PaymentStatusDto status = paymentService.getCurrentSessionPaymentStatus(currentUser);
            return ResponseEntity.ok(ApiResponseWrapper.success("Current session payment status retrieved.", status));

    }

    @GetMapping("/can-enroll")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, Object>> canEnroll(@AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            PaymentStatusDto status = paymentService.getCurrentSessionPaymentStatus(currentUser);
            boolean canEnroll = status.isHasActivePayment() && status.getDetails().contains("Can Enroll: Yes");

            return ResponseEntity.ok(Map.of(
                    "canEnroll", canEnroll,
                    "hasPayment", status.isHasActivePayment(),
                    "userId", currentUser.getId(),
                    "details", status.getDetails()
            ));
        } catch (Exception e) {
            log.error("Error checking enrollment eligibility: {}", e.getMessage());
            return ResponseEntity.ok(Map.of(
                    "canEnroll", false,
                    "hasPayment", false,
                    "error", "Could not verify payment status"
            ));
        }
    }

    @GetMapping("/confirm")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<PaymentResponseDto>> confirmPayment(@RequestParam("payment_id") String paymentId) {
        PaymentResponseDto response = paymentService.confirmPayment(paymentId);
        return ResponseEntity.ok(ApiResponseWrapper.success("Payment confirmed successfully.", response));
    }




    @GetMapping("/my-history")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<List<PaymentResponseDto>>> getMyPaymentHistory(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<PaymentResponseDto> history = paymentService.getPaymentHistory(currentUser.getId());
        return ResponseEntity.ok(ApiResponseWrapper.success("Payment history retrieved successfully.", history));
    }

    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<Page<PaymentResponseDto>>> searchPayments(
            @RequestParam(required = false) String matricNo,
            @RequestParam(required = false) String paymentId,
            @RequestParam(required = false) String academicLevel,
            @RequestParam(required = false) String semester,
            @RequestParam(required = false) PaymentStatus status,
            Pageable pageable) {

        Page<PaymentResponseDto> results = paymentService.searchPayments(
                matricNo, paymentId, academicLevel, semester, status, pageable
        );

        return ResponseEntity.ok(ApiResponseWrapper.success("Payments retrieved successfully.", results));
    }

    @GetMapping("/history/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<List<PaymentResponseDto>>> getAllPaymentHistories() {
        List<PaymentResponseDto> historyList = paymentService.getAllPaymentHistories();
        return ResponseEntity.ok(ApiResponseWrapper.success("All payment histories retrieved successfully.", historyList));
    }
}