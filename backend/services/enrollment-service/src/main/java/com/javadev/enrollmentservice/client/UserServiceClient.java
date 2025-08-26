// File: enrollment-service/src/main/java/com/javadev/enrollmentservice/client/UserServiceClient.java

package com.javadev.enrollmentservice.client;

import com.javadev.enrollmentservice.dto.UserProfileDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class UserServiceClient {

    private final WebClient.Builder webClientBuilder;

    public UserProfileDto getUserProfileById(Long userId) {
        return webClientBuilder.build()
                .get()
                .uri("lb://user-service/internal/users/{userId}", userId)
                .retrieve()
                .bodyToMono(UserProfileDto.class)
                .block();
    }

    public List<UserProfileDto> getUsersByIds(Set<Long> userIds) {
        URI uri = UriComponentsBuilder
                .fromUriString("lb://user-service/internal/users/batch")
                .queryParam("userIds", userIds)
                .build()
                .toUri();

        return webClientBuilder.build()
                .get()
                .uri(uri)
                .retrieve()
                .bodyToFlux(UserProfileDto.class)
                .collectList()
                .block();
    }
}