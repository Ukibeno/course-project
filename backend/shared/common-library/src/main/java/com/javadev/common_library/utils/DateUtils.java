package com.javadev.common_library.utils;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException; // Import for parsing exceptions
import java.util.Date; // For interoperability with legacy Date objects

public class DateUtils {

    public static final String ISO_DATE_TIME_FORMAT = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'";
    public static final DateTimeFormatter ISO_DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern(ISO_DATE_TIME_FORMAT);

    // Private constructor to prevent instantiation
    private DateUtils() {
    }

    public static String formatLocalDateTimeToIso(LocalDateTime dateTime) {
        if (dateTime == null) {
            return null;
        }
        // Ensure UTC timezone for consistency by converting to ZonedDateTime then formatting
        return dateTime.atZone(ZoneId.of("UTC")).format(ISO_DATE_TIME_FORMATTER);
    }

    public static LocalDateTime parseIsoToLocalDateTime(String isoDateTimeString) {
        if (isoDateTimeString == null || isoDateTimeString.isEmpty()) {
            return null;
        }
        try {
            // Parse directly using the formatter.
            // Since the formatter includes 'Z' (UTC designator), the parsed LocalDateTime
            // will reflect the UTC time without retaining a ZoneId internally.
            return LocalDateTime.parse(isoDateTimeString, ISO_DATE_TIME_FORMATTER);
        } catch (DateTimeParseException e) {
            // Log the error or throw a custom exception if needed for specific error handling
            System.err.println("Error parsing ISO date string: " + isoDateTimeString + " - " + e.getMessage());
            throw e; // Re-throw to indicate parsing failure
        }
    }

    /**
     * Returns the current UTC date and time as a LocalDateTime.
     * This is useful for stamping events in a consistent timezone across services.
     *
     * @return The current LocalDateTime in UTC.
     */
    public static LocalDateTime nowUtc() {
        return LocalDateTime.now(ZoneId.of("UTC"));
    }

    // --- Additional Utility Methods for Industrial Practice ---

    /**
     * Converts a LocalDateTime to a ZonedDateTime in a specified ZoneId.
     *
     * @param localDateTime The LocalDateTime to convert.
     * @param zoneId The target ZoneId.
     * @return The ZonedDateTime in the specified zone.
     */
    public static ZonedDateTime toZonedDateTime(LocalDateTime localDateTime, ZoneId zoneId) {
        if (localDateTime == null || zoneId == null) {
            return null;
        }
        return localDateTime.atZone(zoneId);
    }

    /**
     * Converts a ZonedDateTime to a LocalDateTime in UTC.
     * This is useful when you receive a zoned date-time and want to store it consistently in UTC.
     *
     * @param zonedDateTime The ZonedDateTime to convert.
     * @return The LocalDateTime in UTC.
     */
    public static LocalDateTime toLocalDateTimeUtc(ZonedDateTime zonedDateTime) {
        if (zonedDateTime == null) {
            return null;
        }
        return zonedDateTime.withZoneSameInstant(ZoneId.of("UTC")).toLocalDateTime();
    }

    /**
     * Converts a java.util.Date object to LocalDateTime in UTC.
     * Useful for interoperability with older APIs.
     *
     * @param date The java.util.Date object.
     * @return The corresponding LocalDateTime in UTC, or null if input is null.
     */
    public static LocalDateTime convertDateToLocalDateTimeUtc(Date date) {
        if (date == null) {
            return null;
        }
        return date.toInstant().atZone(ZoneId.of("UTC")).toLocalDateTime();
    }

    /**
     * Converts a LocalDateTime object (assumed to be UTC) to a java.util.Date object.
     * Useful for interoperability with older APIs.
     *
     * @param localDateTimeUtc The LocalDateTime object (expected in UTC).
     * @return The corresponding java.util.Date object, or null if input is null.
     */
    public static Date convertLocalDateTimeUtcToDate(LocalDateTime localDateTimeUtc) {
        if (localDateTimeUtc == null) {
            return null;
        }
        // Convert to ZonedDateTime in UTC before converting to Instant and then Date
        return Date.from(localDateTimeUtc.atZone(ZoneId.of("UTC")).toInstant());
    }

    /**
     * Formats a LocalDateTime object to a string using a custom pattern.
     *
     * @param dateTime The LocalDateTime object to format.
     * @param pattern The date-time pattern (e.g., "dd/MM/yyyy HH:mm:ss").
     * @return The formatted string, or null if input is null.
     * @throws IllegalArgumentException if the pattern is invalid.
     */
    public static String formatLocalDateTime(LocalDateTime dateTime, String pattern) {
        if (dateTime == null || pattern == null || pattern.isEmpty()) {
            return null;
        }
        return dateTime.format(DateTimeFormatter.ofPattern(pattern));
    }

    public static LocalDateTime parseLocalDateTime(String dateTimeString, String pattern) {
        if (dateTimeString == null || dateTimeString.isEmpty() || pattern == null || pattern.isEmpty()) {
            return null;
        }
        try {
            return LocalDateTime.parse(dateTimeString, DateTimeFormatter.ofPattern(pattern));
        } catch (DateTimeParseException e) {
            System.err.println("Error parsing date string: " + dateTimeString + " with pattern " + pattern + " - " + e.getMessage());
            throw e;
        }
    }
}