package com.javadev.common_library.enums;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Defines granular permissions within the system.")
public enum Permission {

    // User Permissions
    STUDENT_READ_PROFILE,
    STUDENT_UPDATE_PROFILE,
    ADMIN_FULL_ACCESS, // Broad permission for administrators

    // Course Permissions
    COURSE_CREATE,
    COURSE_READ_ALL,
    COURSE_READ_OWN,
    COURSE_UPDATE,
    COURSE_DELETE,
    COURSE_MANAGE_SCHEDULE,
    COURSE_MANAGE_PREREQUISITES,

    // Enrollment Permissions
    ENROLLMENT_CREATE,
    ENROLLMENT_VIEW_OWN,
    ENROLLMENT_VIEW_ALL,
    ENROLLMENT_APPROVE_REJECT,
    ENROLLMENT_CANCEL,

    // Payment Permissions
    PAYMENT_CREATE,
    PAYMENT_VIEW_OWN,
    PAYMENT_VIEW_ALL,
    PAYMENT_PROCESS,
    PAYMENT_GENERATE_INVOICE,

    // Grade Permissions
    GRADE_ASSIGN,
    GRADE_VIEW_OWN,
    GRADE_VIEW_ALL,

    // Review Permissions
    REVIEW_CREATE,
    REVIEW_VIEW_OWN,
    REVIEW_VIEW_ALL,
    REVIEW_MODERATE,

    // Notification Permissions
    NOTIFICATION_SEND_BULK,
    NOTIFICATION_VIEW_OWN,
    NOTIFICATION_MANAGE_TEMPLATES,
    ANNOUNCEMENT_CREATE,
    ANNOUNCEMENT_VIEW_ALL,
    ANNOUNCEMENT_MANAGE;

    @Override
    public String toString() {
        return name();
    }
}