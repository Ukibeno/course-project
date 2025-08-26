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
@Schema(description = "DTO for changing user's own password")
public class PasswordChangeDto {
    @NotBlank(message = "Old password cannot be empty")
    @Schema(description = "User's current old password", example = "MyOldP@ss1")
    private String oldPassword;

    @NotBlank(message = "New password cannot be empty")
    @Size(min = 8, message = "New password must be at least 8 characters long")
    @Schema(description = "The new password for the user. Must meet complexity requirements.", example = "MyNewP@ss1")
    private String newPassword;
}
