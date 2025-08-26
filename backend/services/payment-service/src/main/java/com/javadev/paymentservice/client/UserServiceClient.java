package com.javadev.paymentservice.client;

import com.javadev.paymentservice.dto.UserProfileDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.util.retry.Retry;

import java.time.Duration;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class UserServiceClient {

    private final WebClient.Builder webClientBuilder;

    public Mono<UserProfileDto> getUserById(Long userId) {
        log.debug("Fetching user profile for ID: {}", userId);

        return webClientBuilder.build()
                .get()
                .uri("lb://user-service/internal/users/{userId}", userId)
                .retrieve()
                .bodyToMono(UserProfileDto.class)
                .doOnSuccess(user -> {
                    if (user != null) {
                        log.debug("Successfully fetched user profile for ID {}: {}", userId);
                    } else {
                        log.warn("Received null user profile for ID: {}", userId);
                    }
                })
                .doOnError(error -> {
                    if (error instanceof WebClientResponseException) {
                        WebClientResponseException webEx = (WebClientResponseException) error;
                        log.error("HTTP {} error fetching user {}: {} - Body: {}",
                                webEx.getStatusCode(), userId, webEx.getMessage(), webEx.getResponseBodyAsString());
                    } else {
                        log.error("Error fetching user profile for ID {}: {}", userId, error.getMessage(), error);
                    }
                })
                .onErrorResume(error -> {
                    log.warn("Returning empty result for user ID {} due to error: {}", userId, error.getMessage());
                    return Mono.empty();
                })
                .retryWhen(Retry.backoff(2, Duration.ofMillis(500))
                        .doAfterRetry(retrySignal ->
                                log.debug("Retrying getUserById for user {} (attempt {})", userId, retrySignal.totalRetries() + 1)));
    }

    public Mono<UserProfileDto> getUserByMatricNo(String matriculationNumber) {
        log.debug("Fetching user profile for matric number: {}", matriculationNumber);

        return webClientBuilder.build()
                .get()
                .uri(uriBuilder -> uriBuilder
                        .path("lb://user-service/api/v1/users/students/search")
                        .queryParam("matriculationNumber", matriculationNumber)
                        .build())
                .retrieve()
                .bodyToMono(UserProfileDto.class)
                .doOnSuccess(user -> {
                    if (user != null) {
                        log.debug("Successfully fetched user profile for matric {}: {} (ID: {})",
                                matriculationNumber, user.getUserId());
                    } else {
                        log.warn("Received null user profile for matric: {}", matriculationNumber);
                    }
                })
                .doOnError(error -> {
                    if (error instanceof WebClientResponseException) {
                        WebClientResponseException webEx = (WebClientResponseException) error;
                        log.error("HTTP {} error fetching user by matric {}: {} - Body: {}",
                                webEx.getStatusCode(), matriculationNumber, webEx.getMessage(), webEx.getResponseBodyAsString());
                    } else {
                        log.error("Error fetching user profile for matric {}: {}", matriculationNumber, error.getMessage(), error);
                    }
                })
                .onErrorResume(error -> {
                    log.warn("Returning empty result for matric {} due to error: {}", matriculationNumber, error.getMessage());
                    return Mono.empty();
                })
                .retryWhen(Retry.backoff(2, Duration.ofMillis(500))
                        .doAfterRetry(retrySignal ->
                                log.debug("Retrying getUserByMatricNo for matric {} (attempt {})", matriculationNumber, retrySignal.totalRetries() + 1)));
    }

    public Flux<UserProfileDto> getUsersByIds(List<Long> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            log.debug("No user IDs provided, returning empty flux");
            return Flux.empty();
        }

        log.debug("Fetching user profiles for IDs: {}", userIds);
        String idsParam = userIds.stream().map(String::valueOf).reduce((a, b) -> a + "," + b).orElse("");

        return webClientBuilder.build()
                .get()
                .uri(uriBuilder -> uriBuilder
                        .path("lb://user-service/internal/users/batch")
                        .queryParam("ids", idsParam)
                        .build())
                .retrieve()
                .bodyToFlux(UserProfileDto.class)
                .doOnNext(user -> log.debug("Received user profile: {} (ID: {})",  user.getUserId()))
                .doOnComplete(() -> log.debug("Completed fetching batch user profiles"))
                .doOnError(error -> {
                    if (error instanceof WebClientResponseException) {
                        WebClientResponseException webEx = (WebClientResponseException) error;
                        log.error("HTTP {} error fetching users by IDs {}: {} - Body: {}",
                                webEx.getStatusCode(), userIds, webEx.getMessage(), webEx.getResponseBodyAsString());
                    } else {
                        log.error("Error fetching user profiles for IDs {}: {}", userIds, error.getMessage(), error);
                    }
                })
                .onErrorResume(error -> {
                    log.warn("Returning empty flux for user IDs {} due to error: {}", userIds, error.getMessage());
                    return Flux.empty();
                })
                .retryWhen(Retry.backoff(2, Duration.ofMillis(500))
                        .doAfterRetry(retrySignal ->
                                log.debug("Retrying getUsersByIds for IDs {} (attempt {})", userIds, retrySignal.totalRetries() + 1)));
    }
}