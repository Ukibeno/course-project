package com.javadev.paymentservice.dto.response;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import com.javadev.paymentservice.dto.UserProfileDto;
import com.javadev.paymentservice.enums.PaymentStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PaymentResponseDto {
    private String paymentId;
    private UserProfileDto user;
    private Long amount;
    private String currency;
    private AcademicLevel academicLevel;
    private Semester semester;
    private PaymentStatus status;
    private LocalDateTime paidAt;
}
