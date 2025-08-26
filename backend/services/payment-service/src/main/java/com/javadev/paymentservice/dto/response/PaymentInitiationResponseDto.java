package com.javadev.paymentservice.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PaymentInitiationResponseDto {
    private String paymentId;
    private String checkoutUrl;
    private Long amount;
    private String currency;
}
