package com.javadev.user_service.dto.request;


import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "DTO for refreshing an expired access token using a refresh token")
public class RefreshTokenDto {
    @NotBlank(message = "Refresh token cannot be empty")
    @Schema(description = "The refresh token obtained during login", example = "some-long-uuid-refresh-token-string")
    private String refreshToken;
}
