package com.javadev.enrollmentservice.client;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.AcademicYear;
import com.javadev.common_library.enums.Semester; // Make sure this is also included
import com.javadev.enrollmentservice.dto.request.PaymentStatusDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentServiceClient {

    private final WebClient.Builder webClientBuilder;

    // This method signature is now for a blocking service
    public Mono<Boolean> hasActivePayment(Long userId, AcademicLevel academicLevel, Semester semester) {
        log.debug("Checking for active payment for user {}, level {}, semester {}", userId, academicLevel, semester);

        return webClientBuilder.build()
                .get()
                .uri("lb://payment-service/internal/payments/status-check", uriBuilder -> uriBuilder
                        .queryParam("userId", userId)
                        .queryParam("academicLevel", academicLevel.name()) // Send the enum name as a string
                        .queryParam("semester", semester.name())
                        .build())
                .retrieve()
                .bodyToMono(Boolean.class)
                .doOnError(error -> log.error("Failed to check payment status for user {}: {}", userId, error.getMessage()))
                .onErrorReturn(false); // Default to false if the check fails for any reason
    }
}