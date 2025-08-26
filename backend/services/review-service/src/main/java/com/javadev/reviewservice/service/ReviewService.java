package com.javadev.reviewservice.service;

import com.javadev.reviewservice.client.EnrollmentServiceClient;
import com.javadev.reviewservice.dto.ReviewRequestDto;
import com.javadev.reviewservice.dto.ReviewResponseDto;
import com.javadev.reviewservice.exception.AlreadyExistsException;
import com.javadev.reviewservice.exception.NotEligibleException;
import com.javadev.reviewservice.mapper.ReviewMapper;
import com.javadev.reviewservice.model.Review;
import com.javadev.reviewservice.repository.ReviewRepository;
import com.javadev.security_library.models.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Duration; // Import for the timeout
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {
    private final ReviewRepository reviewRepository;
    private final EnrollmentServiceClient enrollmentServiceClient;
    private final EnrichmentService enrichmentService;
    private final ReviewMapper reviewMapper;

    @Transactional
    public ReviewResponseDto createReview(Long courseId, ReviewRequestDto request, UserPrincipal currentUser) {
        Long userId = currentUser.getId();

        if (reviewRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new AlreadyExistsException("You have already submitted a review for this course.");
        }

        // FINAL VERSION: Added a 10-second timeout to the blocking call for stability.
        Boolean isEligible = enrollmentServiceClient.isEligibleToReview(userId, courseId)
                .block(Duration.ofSeconds(10));

        if (Boolean.FALSE.equals(isEligible)) {
            throw new NotEligibleException("You must be approved for or have completed this course to leave a review.");
        }

        Review newReview = Review.builder()
                .userId(userId)
                .courseId(courseId)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        // Capture the saved entity which includes the generated ID.
        Review savedReview = reviewRepository.save(newReview);

        // FINAL VERSION: Pass the complete, saved entity to the enrichment service.
        // This fixes the bug where enrichment was being skipped.
        return enrichmentService.enrichReviewResponse(savedReview);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponseDto> getReviewsForCourse(Long courseId) {
        List<Review> reviews = reviewRepository.findByCourseId(courseId);
        return enrichmentService.enrichReviewList(reviews);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponseDto> getAllReviews() {
        List<Review> reviews = reviewRepository.findAll();
        return enrichmentService.enrichReviewList(reviews);
    }
}