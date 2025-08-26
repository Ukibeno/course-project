package com.javadev.reviewservice.client;

import com.javadev.reviewservice.dto.UserProfileDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import java.util.List;

@Service
@Slf4j
public class UserServiceClient {
    private final WebClient.Builder webClientBuilder;

    public UserServiceClient(WebClient.Builder webClientBuilder) {
        this.webClientBuilder = webClientBuilder;
    }

    public Mono<UserProfileDto> getUserById(Long userId) {
        log.info("Fetching details for userId: {}", userId);
        return webClientBuilder.build().get()
                .uri("lb://user-service/internal/users/{id}", userId)
                .retrieve()
                .bodyToMono(UserProfileDto.class)
                .onErrorResume(error -> {
                    log.error("Error fetching user details for ID {}: {}", userId, error.getMessage());
                    return Mono.empty();
                });
    }

    public Flux<UserProfileDto> getUsersByIds(List<Long> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return Flux.empty();
        }
        log.info("Fetching batch profiles for user IDs: {}", userIds);
        return webClientBuilder.build().get()
                // FINAL VERSION: Corrected the URI construction.
                .uri("lb://user-service/internal/users/batch", uriBuilder -> uriBuilder
                        .queryParam("userIds", userIds).build())
                .retrieve()
                .bodyToFlux(UserProfileDto.class)
                .onErrorResume(error -> {
                    log.error("Error fetching batch user details: {}", error.getMessage());
                    return Flux.empty();
                });
    }
}