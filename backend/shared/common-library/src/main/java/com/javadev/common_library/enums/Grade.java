package com.javadev.common_library.enums;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Defines the possible grades for a course.")
public enum Grade {
    A,
    B,
    C,
    D,
    FAIL,
    NOT_GRADED
}
