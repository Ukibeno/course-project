//package com.javadev.paymentservice.controller;
//
//import com.javadev.common_library.dto.ApiResponseWrapper;
//import com.javadev.paymentservice.PaymentServiceApplication;
//import com.javadev.paymentservice.dto.response.PaymentResponseDto;
//import com.javadev.paymentservice.enums.PaymentStatus;
//import com.javadev.paymentservice.model.Payment;
//import com.javadev.paymentservice.service.PaymentService;
//import lombok.RequiredArgsConstructor;
//import org.springframework.data.domain.Page;
//import org.springframework.data.domain.Pageable;
//import org.springframework.data.jpa.domain.Specification;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.web.bind.annotation.*;
//
//@RestController
//@RequestMapping("/api/v1/admin/payments")
//@RequiredArgsConstructor
//@PreAuthorize("hasRole('ADMIN')")
//public class AdminPaymentController {
//    private final PaymentService paymentService;
//
//    @GetMapping("/search")
//    public ResponseEntity<ApiResponseWrapper<Page<PaymentResponseDto>>> searchPayments(
//            @RequestParam(required = false) String matricNo,
//            @RequestParam(required = false) String paymentId,
//            @RequestParam(required = false) String academicLevel,
//            @RequestParam(required = false) String semester,
//            @RequestParam(required = false) PaymentStatus status,
//            Pageable pageable) {
//
//        Page<PaymentResponseDto> results = paymentService.searchPayments(
//                matricNo, paymentId, academicLevel, semester, status, pageable
//        );
//
//        return ResponseEntity.ok(ApiResponseWrapper.success("Payments retrieved successfully.", results));
//    }
//}
