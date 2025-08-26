package com.javadev.common_library.converter;


import com.javadev.common_library.enums.AcademicLevel;
import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

/**
 * A Spring Converter to translate a String from a URL parameter into an AcademicLevel enum.
 * @Component makes it a Spring bean, and Spring Boot will automatically register it.
 */
@Component
public class StringToAcademicLevelConverter implements Converter<String, AcademicLevel> {

    @Override
    public AcademicLevel convert(String source) {
        if (source == null || source.isBlank()) {
            return null;
        }
        try {
            int level = Integer.parseInt(source);
            return AcademicLevel.fromValue(level);
        } catch (NumberFormatException e) {
            try {
                return AcademicLevel.valueOf(source.toUpperCase());
            } catch (IllegalArgumentException ex) {
                throw new IllegalArgumentException("Cannot convert '" + source + "' to an AcademicLevel.");
            }
        }
    }
}