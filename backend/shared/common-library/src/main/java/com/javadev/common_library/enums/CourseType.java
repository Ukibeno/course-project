package com.javadev.common_library.enums;
import io.swagger.v3.oas.annotations.media.Schema;


@Schema(description = "Defines the types of courses offered.")
public enum CourseType {
    ELECTIVE,
    CORE
}
