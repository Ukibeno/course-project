package com.javadev.reviewservice.client;

import com.javadev.reviewservice.dto.EnrollmentStatusDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
@Slf4j
public class EnrollmentServiceClient {
    private final WebClient.Builder webClientBuilder;

    // FINAL VERSION: Constructor no longer sets a baseUrl.
    public EnrollmentServiceClient(WebClient.Builder webClientBuilder) {
        this.webClientBuilder = webClientBuilder;
    }

    public Mono<Boolean> isEligibleToReview(Long userId, Long courseId) {
        log.info("Checking review eligibility for student {} and course {}", userId, courseId);
        return webClientBuilder.build().get()
                // The full path with the service name is now used here.
                .uri("lb://enrollment-service/internal/enrollments/users/{userId}/courses/{courseId}/eligibility", userId, courseId)
                .retrieve()
                .bodyToMono(EnrollmentStatusDto.class)
                .map(EnrollmentStatusDto::isEnrolledAndCompletedOrApproved)
                .onErrorReturn(false);
    }
}