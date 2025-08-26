package com.javadev.common_library.enums;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Defines the enrollment statuses for courses.")
public enum EnrollmentStatus {
    PENDING_APPROVAL,
    APPROVED,
    REJECTED,
    DROPPED,
}
