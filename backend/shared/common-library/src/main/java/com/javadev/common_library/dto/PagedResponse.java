package com.javadev.common_library.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.List;

@EqualsAndHashCode(callSuper = true) // Includes fields from PaginationDto in equals/hashCode
@Data
@NoArgsConstructor
@Schema(description = "A standardized response structure for paginated results")
public class PagedResponse<T> extends PaginationDto {

    @Schema(description = "The list of items for the current page")
    private List<T> content;

    public PagedResponse(List<T> content, int page, int size, long totalElements, int totalPages, boolean last) {
        super(page, size, totalElements, totalPages, last);
        this.content = content;
    }
}