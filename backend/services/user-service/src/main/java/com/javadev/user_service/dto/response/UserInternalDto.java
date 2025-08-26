package com.javadev.user_service.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserInternalDto {
    private Long userId;

    private String email;

    private String firstName;

    private String lastName;
}
