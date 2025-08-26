package com.javadev.common_library.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Pagination metadata for list responses")
public class PaginationDto {

    @Schema(description = "The current page number (0-indexed)", example = "0")
    private int page;

    @Schema(description = "The number of elements per page", example = "10")
    private int size;

    @Schema(description = "The total number of elements across all pages", example = "100")
    private long totalElements;

    @Schema(description = "The total number of pages", example = "10")
    private int totalPages;

    @Schema(description = "Indicates if the current page is the last page", example = "false")
    private boolean last;
}