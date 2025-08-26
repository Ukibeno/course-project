package com.javadev.reviewservice.controller;

import com.javadev.common_library.dto.ApiResponseWrapper;
import com.javadev.reviewservice.dto.ReviewRequestDto;
import com.javadev.reviewservice.dto.ReviewResponseDto;
import com.javadev.reviewservice.service.ReviewService;
import com.javadev.security_library.models.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {
    private final ReviewService reviewService;

    @PostMapping("/courses/{courseId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseWrapper<ReviewResponseDto>> createReview(
            @PathVariable Long courseId,
            @Valid @RequestBody ReviewRequestDto request,
            @AuthenticationPrincipal UserPrincipal currentUser) {

        ReviewResponseDto newReview = reviewService.createReview(courseId, request, currentUser);
        return new ResponseEntity<>(
                ApiResponseWrapper.success("Review submitted successfully.", newReview),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/courses/{courseId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<List<ReviewResponseDto>>> getReviewsForCourse(@PathVariable Long courseId) {
        List<ReviewResponseDto> reviews = reviewService.getReviewsForCourse(courseId);
        return ResponseEntity.ok(ApiResponseWrapper.success("Reviews retrieved successfully.", reviews));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseWrapper<List<ReviewResponseDto>>> getAllReviews() {
        List<ReviewResponseDto> reviews = reviewService.getAllReviews();
        return ResponseEntity.ok(ApiResponseWrapper.success("Reviews retrieved successfully.", reviews));
    }
}