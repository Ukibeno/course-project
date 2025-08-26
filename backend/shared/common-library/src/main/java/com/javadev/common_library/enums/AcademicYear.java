package com.javadev.common_library.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum AcademicYear {
    _2024_2025("2024-2025"),
    _2025_2026("2025-2026"),
    _2026_2027("2026-2027"),
    // Add more academic years as needed
    UNKNOWN("UNKNOWN"); // Fallback for undefined year

    private final String label;

    AcademicYear(String label) {
        this.label = label;
    }

    @JsonValue // This annotation tells Jackson to serialize/deserialize using the label
    public String getLabel() {
        return label;
    }

    @JsonCreator // This annotation tells Jackson how to create the enum from a String
    public static AcademicYear fromLabel(String label) {
        for (AcademicYear year : AcademicYear.values()) {
            if (year.label.equalsIgnoreCase(label)) {
                return year;
            }
        }
        // Fallback or throw exception if year is not recognized
        return UNKNOWN;
        // throw new IllegalArgumentException("Unknown academic year: " + label);
    }
}