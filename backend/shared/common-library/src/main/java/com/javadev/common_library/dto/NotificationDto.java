package com.javadev.common_library.dto;

import com.javadev.common_library.enums.NotificationChannel;
import com.javadev.common_library.enums.NotificationPriority;
import com.javadev.common_library.enums.NotificationType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "DTO for sending or receiving notification details")
public class NotificationDto {

    @Schema(description = "Unique identifier of the notification", example = "9001")
    private Long notificationId;

    @Schema(description = "ID of the recipient user", example = "1")
    private Long recipientId;

    @Schema(description = "Type of notification", example = "ENROLLMENT_CONFIRMATION")
    private NotificationType type;

    @Schema(description = "Channel through which the notification should be sent or was sent", example = "EMAIL")
    private NotificationChannel channel;

    @Schema(description = "Priority of the notification", example = "HIGH")
    private NotificationPriority priority;

    @Schema(description = "Subject of the notification (e.g., for email/push)", example = "Enrollment Confirmation")
    private String subject;

    @Schema(description = "Main content/body of the notification")
    private String content;

    @Schema(description = "Optional map of dynamic data for template rendering (e.g., {'courseName': 'Math 101'})")
    private Map<String, String> templateData;

    @Schema(description = "Timestamp when the notification was created")
    private LocalDateTime createdAt;

    @Schema(description = "Timestamp when the notification was sent (if applicable)")
    private LocalDateTime sentAt;

    @Schema(description = "Indicates if the notification has been read by the recipient", example = "false")
    private boolean read;
}