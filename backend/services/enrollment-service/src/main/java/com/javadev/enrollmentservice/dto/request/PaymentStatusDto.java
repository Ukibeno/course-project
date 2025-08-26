package com.javadev.enrollmentservice.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PaymentStatusDto {
    private Long userId;
    private boolean hasActivePayment;
    private String details;
}
