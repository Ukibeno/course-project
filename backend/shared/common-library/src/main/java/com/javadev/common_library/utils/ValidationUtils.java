package com.javadev.common_library.utils;

import java.util.Collection; // For validating collections
import java.util.Map;       // For validating maps
import java.util.regex.Pattern;


public final class ValidationUtils { // Made final to prevent subclassing

    // Regex Patterns
    // The existing email pattern is good for common cases. For stricter RFC 5322 compliance, it gets much more complex.
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,63}$"); // Adjusted TLD to 63 chars for modern TLDs

    // Password strength: Min 8 chars, at least one digit, one lower, one upper, one special, no whitespace
    private static final Pattern PASSWORD_STRENGTH_PATTERN = Pattern.compile(
            "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&+=])(?=\\S+$).{8,}$");

    // Phone number: Simple pattern, adjust as needed for specific country codes/formats
    // This example allows optional + prefix, digits, spaces, hyphens, and parentheses.
    // For specific country validation (e.g., Nigerian numbers), a more tailored regex is needed.
    private static final Pattern PHONE_NUMBER_PATTERN = Pattern.compile(
            "^\\+?[0-9\\s\\-()]{7,25}$"); // Basic pattern, covers many international formats

    // Username: Alphanumeric, underscores, hyphens, 3-20 characters
    private static final Pattern USERNAME_PATTERN = Pattern.compile(
            "^[a-zA-Z0-9_-]{3,20}$");

    // URL validation: Basic pattern for HTTP/HTTPS URLs
    private static final Pattern URL_PATTERN = Pattern.compile(
            "^(https?://)?([\\da-z\\.-]+)\\.([a-z\\.]{2,6})([\\/\\w\\.-]*)*\\/?$");

    // Private constructor to prevent instantiation, as it's a utility class
    private ValidationUtils() {
    }

    /**
     * Validates if the given string is a syntactically valid email address.
     * Uses a common regex pattern that covers most valid email formats.
     *
     * @param email The email string to validate.
     * @return true if the email is valid, false otherwise (including null or empty).
     */
    public static boolean isValidEmail(String email) {
        return email != null && EMAIL_PATTERN.matcher(email).matches();
    }

    /**
     * Validates if the given password meets predefined strength requirements.
     * Requirements: Minimum 8 characters, at least one digit, one lowercase letter,
     * one uppercase letter, one special character (!@#$%^&+=), and no whitespace.
     *
     * @param password The password string to validate.
     * @return true if the password is strong, false otherwise.
     */
    public static boolean isStrongPassword(String password) {
        return password != null && PASSWORD_STRENGTH_PATTERN.matcher(password).matches();
    }

    /**
     * Validates if the given string adheres to the "YYYY-YYYY" academic year format.
     * Ensures both years are in the 20xx range and the format is correct.
     *
     * @param academicYear The academic year string (e.g., "2023-2024").
     * @return true if the format is valid, false otherwise.
     */
    public static boolean isValidAcademicYearFormat(String academicYear) {
        // Updated regex to ensure the first year is less than the second year
        if (academicYear == null || !academicYear.matches("^(20\\d{2})-(20\\d{2})$")) {
            return false;
        }
        try {
            String[] years = academicYear.split("-");
            int startYear = Integer.parseInt(years[0]);
            int endYear = Integer.parseInt(years[1]);
            // Basic check: end year must be exactly one year after start year
            // Or adjust logic based on what "academic year" truly means (e.g., can be 2023-2023 for a single year term)
            return endYear == startYear + 1; // Assuming typical AAAA-BBBB where BBBB = AAAA+1
        } catch (NumberFormatException e) {
            // Should not happen if regex passes, but as a safeguard
            return false;
        }
    }

    /**
     * Checks if a string is not null and not empty after trimming whitespace.
     *
     * @param str The string to check.
     * @return true if the string is not null and contains non-whitespace characters, false otherwise.
     */
    public static boolean isNotNullOrEmpty(String str) {
        return str != null && !str.trim().isEmpty();
    }

    /**
     * Checks if a string is null or empty after trimming whitespace.
     *
     * @param str The string to check.
     * @return true if the string is null or empty/whitespace, false otherwise.
     */
    public static boolean isNullOrEmpty(String str) {
        return str == null || str.trim().isEmpty();
    }

    /**
     * Validates if the given string is a valid phone number.
     * This is a basic check. For strict international or country-specific validation,
     * consider using a dedicated library (e.g., Google's libphonenumber).
     *
     * @param phoneNumber The phone number string to validate.
     * @return true if the phone number matches the basic pattern, false otherwise.
     */
    public static boolean isValidPhoneNumber(String phoneNumber) {
        return phoneNumber != null && PHONE_NUMBER_PATTERN.matcher(phoneNumber).matches();
    }

    /**
     * Validates if the given string is a valid username.
     * Rules: Alphanumeric, underscores, hyphens allowed, 3 to 20 characters long.
     *
     * @param username The username string to validate.
     * @return true if the username is valid, false otherwise.
     */
    public static boolean isValidUsername(String username) {
        return username != null && USERNAME_PATTERN.matcher(username).matches();
    }

    /**
     * Validates if the given string is a valid URL (HTTP or HTTPS).
     * This is a basic regex check. For more robust URL validation, consider
     * using Java's URL class or Apache Commons Validators.
     *
     * @param url The URL string to validate.
     * @return true if the URL matches the pattern, false otherwise.
     */
    public static boolean isValidUrl(String url) {
        return url != null && URL_PATTERN.matcher(url).matches();
    }

    /**
     * Checks if a Collection is null or empty.
     *
     * @param collection The collection to check.
     * @return true if the collection is null or has no elements, false otherwise.
     */
    public static boolean isCollectionNullOrEmpty(Collection<?> collection) {
        return collection == null || collection.isEmpty();
    }

    /**
     * Checks if a Map is null or empty.
     *
     * @param map The map to check.
     * @return true if the map is null or has no key-value mappings, false otherwise.
     */
    public static boolean isMapNullOrEmpty(Map<?, ?> map) {
        return map == null || map.isEmpty();
    }

    /**
     * Validates if an integer is within a specified range (inclusive).
     *
     * @param value The integer value.
     * @param min The minimum allowed value.
     * @param max The maximum allowed value.
     * @return true if value is within the range, false otherwise.
     */
    public static boolean isIntInRange(int value, int min, int max) {
        return value >= min && value <= max;
    }

    /**
     * Validates if a long is within a specified range (inclusive).
     *
     * @param value The long value.
     * @param min The minimum allowed value.
     * @param max The maximum allowed value.
     * @return true if value is within the range, false otherwise.
     */
    public static boolean isLongInRange(long value, long min, long max) {
        return value >= min && value <= max;
    }

    /**
     * Validates if a double is within a specified range (inclusive).
     *
     * @param value The double value.
     * @param min The minimum allowed value.
     * @param max The maximum allowed value.
     * @return true if value is within the range, false otherwise.
     */
    public static boolean isDoubleInRange(double value, double min, double max) {
        return value >= min && value <= max;
    }
}