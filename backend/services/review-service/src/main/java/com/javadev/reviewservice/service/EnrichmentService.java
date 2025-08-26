package com.javadev.reviewservice.service;

import com.javadev.reviewservice.client.CourseServiceClient;
import com.javadev.reviewservice.client.UserServiceClient;
import com.javadev.reviewservice.dto.CourseDto;
import com.javadev.reviewservice.dto.ReviewResponseDto;
import com.javadev.reviewservice.dto.UserProfileDto;
import com.javadev.reviewservice.mapper.ReviewMapper;
import com.javadev.reviewservice.model.Review;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.time.Duration; // FINAL VERSION: Import for timeouts
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class EnrichmentService {

    private final UserServiceClient userServiceClient;
    private final CourseServiceClient courseServiceClient;
    private final ReviewMapper reviewMapper;

    // FINAL VERSION: The method signature is corrected to accept the 'Review' entity.
    public ReviewResponseDto enrichReviewResponse(Review review) {
        if (review == null) {
            log.warn("Attempted to enrich a null Review entity");
            return null;
        }

        // The IDs are now reliably taken from the entity.
        Long userId = review.getUserId();
        Long courseId = review.getCourseId();

        try {
            // Use Mono.zip to fetch user and course details in parallel.
            Mono<ReviewResponseDto> enrichedMono = Mono.zip(
                    userServiceClient.getUserById(userId).defaultIfEmpty(new UserProfileDto()),
                    courseServiceClient.getCourseById(courseId).defaultIfEmpty(new CourseDto())
            ).map(tuple -> {
                // First, map the basic review entity to its DTO form.
                ReviewResponseDto dto = reviewMapper.toDto(review);
                // Then, set the enriched objects fetched from other services.
                dto.setStudent(tuple.getT1());
                dto.setCourse(tuple.getT2());
                return dto;
            });

            // FINAL VERSION: Added a 10-second timeout to the blocking call for stability.
            return enrichedMono.block(Duration.ofSeconds(10));

        } catch (Exception e) {
            log.error("Error enriching review for userId {} and courseId {}: {}", userId, courseId, e.getMessage());
            // Fallback: return the basic DTO without enrichment.
            return reviewMapper.toDto(review);
        }
    }

    public List<ReviewResponseDto> enrichReviewList(List<Review> reviews) {
        if (reviews == null || reviews.isEmpty()) {
            return List.of();
        }

        List<Long> userIds = reviews.stream().map(Review::getUserId).distinct().toList();
        List<Long> courseIds = reviews.stream().map(Review::getCourseId).distinct().toList();

        try {
            Mono<Map<Long, UserProfileDto>> usersMapMono = userServiceClient.getUsersByIds(userIds)
                    .collectMap(UserProfileDto::getUserId, Function.identity());

            Mono<Map<Long, CourseDto>> coursesMapMono = courseServiceClient.getCoursesByIds(courseIds)
                    .collectMap(CourseDto::getId, Function.identity());

            return Mono.zip(usersMapMono, coursesMapMono)
                    .map(tuple -> {
                        Map<Long, UserProfileDto> userMap = tuple.getT1();
                        Map<Long, CourseDto> courseMap = tuple.getT2();

                        return reviews.stream()
                                .map(review -> {
                                    ReviewResponseDto dto = reviewMapper.toDto(review);
                                    // Set a default empty object if a user/course wasn't found
                                    dto.setStudent(userMap.getOrDefault(review.getUserId(), new UserProfileDto()));
                                    dto.setCourse(courseMap.getOrDefault(review.getCourseId(), new CourseDto()));
                                    return dto;
                                })
                                .collect(Collectors.toList());
                    })
                    // FINAL VERSION: Added a 10-second timeout to the blocking call for stability.
                    .block(Duration.ofSeconds(10));

        } catch (Exception e) {
            log.error("Error enriching review list: {}", e.getMessage());
            // Fallback: return un-enriched DTOs rather than failing the whole request.
            return reviews.stream()
                    .map(reviewMapper::toDto)
                    .collect(Collectors.toList());
        }
    }
}