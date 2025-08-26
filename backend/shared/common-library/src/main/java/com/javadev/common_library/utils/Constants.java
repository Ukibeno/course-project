package com.javadev.common_library.utils;

public final class Constants {

    private Constants() {
        // Private constructor to prevent instantiation
    }

    // JWT related constants (if not fully in security-lib properties)
    public static final String AUTHORIZATION_HEADER = "Authorization";
    public static final String BEARER_PREFIX = "Bearer ";

    // Token expiration days
    public static final int REFRESH_TOKEN_EXPIRY_DAYS = 30;
    public static final int EMAIL_VERIFICATION_EXPIRY_DAYS = 7;
    public static final int PASSWORD_RESET_EXPIRY_HOURS = 24;

    // Pagination defaults
    public static final int DEFAULT_PAGE_NUMBER = 0;
    public static final int DEFAULT_PAGE_SIZE = 10;
    public static final String DEFAULT_SORT_BY = "createdAt";
    public static final String DEFAULT_SORT_DIRECTION = "desc";

    // Email content variables (placeholders for templates)
    public static final String EMAIL_VERIFICATION_LINK_VAR = "verificationLink";
    public static final String PASSWORD_RESET_LINK_VAR = "resetLink";
    public static final String EMAIL_FROM_ADDRESS = "noreply@studentsystem.com";

    // Kafka topics (already in KafkaConfig, but can be here too for quick access)
    // public static final String TOPIC_USER_EVENTS = "user-events-topic"; // Prefer KafkaConfig

    // Common messages
    public static final String SUCCESS_MESSAGE = "Operation successful";
    public static final String FAILED_MESSAGE = "Operation failed";
}