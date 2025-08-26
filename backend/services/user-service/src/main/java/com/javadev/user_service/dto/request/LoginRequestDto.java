package com.javadev.user_service.dto.request;


import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequestDto {
    @NotBlank(message = "Matric No or email cannot be empty")
    private String usernameOrEmailOrMatricNo;

    @NotBlank(message = "Password cannot be empty")
    private String password;
}
