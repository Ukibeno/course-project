// File: common-library/src/main/java/com/javadev/common_library/enums/AcademicLevel.java
package com.javadev.common_library.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Defines the academic level of a student or course.", example = "100")
public enum AcademicLevel {
    L100(100),
    L200(200),
    L300(300),
    L400(400),
    L500(500);

    private final int level;

    AcademicLevel(int level) {
        this.level = level;
    }

    /**
     * For JSON Serialization (Java -> JSON).
     * @JsonValue tells Jackson to use the integer value (e.g., 100) in API responses.
     */
    @JsonValue
    public int getLevel() {
        return level;
    }

    /**
     * For JSON Deserialization (JSON -> Java).
     * @JsonCreator tells Jackson to use this method to find the correct enum
     * when it receives an integer in a JSON request body.
     */
    @JsonCreator
    public static AcademicLevel fromValue(int value) {
        for (AcademicLevel levelEnum : values()) {
            if (levelEnum.level == value) {
                return levelEnum;
            }
        }
        throw new IllegalArgumentException("Unknown academic level: " + value);
    }
}