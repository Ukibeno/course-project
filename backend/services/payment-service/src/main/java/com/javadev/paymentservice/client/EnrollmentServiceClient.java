// File: payment-service/src/main/java/com/javadev/paymentservice/client/EnrollmentServiceClient.java

package com.javadev.paymentservice.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import reactor.util.retry.Retry;

import java.time.Duration;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class EnrollmentServiceClient {

    private final WebClient.Builder webClientBuilder;


    public void unlockEnrollmentsForUser(Long userId) {

        log.info("Sending unlock notification for user ID: {}", userId);

        if (userId == null || userId <= 0) {
            log.error("Invalid user ID provided: {}", userId);
            return;
        }

        webClientBuilder.build()
                .post()
                .uri("lb://enrollment-service/internal/enrollments/unlock-for-user/{userId}", userId)
                .retrieve()
                .bodyToMono(Void.class) // We don't expect a response body
                .doOnSuccess(response -> log.info("Successfully sent unlock notification for user ID: {}", userId))
                .doOnError(error -> log.error("Error sending unlock notification for user ID {}: {}", userId, error.getMessage()))
                .retryWhen(Retry.backoff(2, Duration.ofMillis(500)) // Retry twice on failure with a delay
                        .doAfterRetry(retrySignal -> log.warn("Retrying unlock notification for user {} (attempt {})", userId, retrySignal.totalRetries() + 1)))
                .subscribe(); // Use subscribe() for non-blocking execution
    }

    public boolean verifyEnrollmentStatus(Long userId) {
        try {
            log.debug("Verifying enrollment status for user ID: {}", userId);

            Map<String, Object> response = webClientBuilder.build()
                    .get()
                    .uri("lb://enrollment-service/internal/enrollments/user/{userId}/has-pending", userId)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(Duration.ofSeconds(5))
                    .block();

            Boolean hasPending = (Boolean) response.get("hasPendingEnrollments");
            // If no pending enrollments, it means they can enroll (unlock was successful)
            boolean canEnroll = !Boolean.TRUE.equals(hasPending);

            log.debug("User {} enrollment verification: canEnroll={}", userId, canEnroll);
            return canEnroll;

        } catch (Exception e) {
            log.warn("Error verifying enrollment status for user ID {}: {}", userId, e.getMessage());
            // Default to true if we can't verify (optimistic approach)
            return true;
        }
    }
}
