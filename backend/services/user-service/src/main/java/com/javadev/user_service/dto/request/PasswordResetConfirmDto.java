package com.javadev.user_service.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "DTO for confirming and setting a new password during reset")
public class PasswordResetConfirmDto {
    @NotBlank(message = "Reset token cannot be empty")
    @Schema(description = "The password reset token received via email", example = "a1b2c3d4-e5f6-7890-1234-567890abcdef")
    private String token;

    @NotBlank(message = "New password cannot be empty")
    @Size(min = 8, message = "New password must be at least 8 characters long")
    @Schema(description = "The new password for the user. Must meet complexity requirements.", example = "NewSecureP@ss1")
    private String newPassword;
}
