package com.javadev.reviewservice.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
@Data
public class ReviewRequestDto {
    @NotNull @Min(1) @Max(5)
    private int rating;
    @Size(max = 1000)
    private String comment;
}