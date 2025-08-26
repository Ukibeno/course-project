package com.javadev.reviewservice.client;

import com.javadev.reviewservice.dto.CourseDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import java.util.List;

@Service
@Slf4j
public class CourseServiceClient {
    private final WebClient.Builder webClientBuilder;

    // FINAL VERSION: Constructor no longer sets a baseUrl.
    public CourseServiceClient(WebClient.Builder webClientBuilder) {
        this.webClientBuilder = webClientBuilder;
    }

    public Mono<CourseDto> getCourseById(Long courseId) {
        log.info("Fetching details for courseId: {}", courseId);
        return webClientBuilder.build().get()
                // The full path with the service name is now used here.
                .uri("lb://course-service/internal/courses/{id}", courseId)
                .retrieve()
                .bodyToMono(CourseDto.class)
                .onErrorResume(error -> {
                    log.error("Error fetching course details for ID {}: {}", courseId, error.getMessage());
                    return Mono.empty();
                });
    }

    public Flux<CourseDto> getCoursesByIds(List<Long> courseIds) {
        if (courseIds == null || courseIds.isEmpty()) {
            return Flux.empty();
        }
        log.info("Fetching batch profiles for course IDs: {}", courseIds);
        return webClientBuilder.build().post()
                // The full path with the service name is now used here.
                .uri("lb://course-service/internal/courses/batch")
                .bodyValue(courseIds)
                .retrieve()
                .bodyToFlux(CourseDto.class)
                .onErrorResume(error -> {
                    log.error("Error fetching batch course details: {}", error.getMessage());
                    return Flux.empty();
                });
    }
}