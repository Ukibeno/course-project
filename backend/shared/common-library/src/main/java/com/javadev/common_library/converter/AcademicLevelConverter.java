package com.javadev.common_library.converter;


import com.javadev.common_library.enums.AcademicLevel;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import org.springframework.stereotype.Component;


@Component
@Converter(autoApply = true)
public class AcademicLevelConverter implements AttributeConverter<AcademicLevel, Integer> {

    @Override
    public Integer convertToDatabaseColumn(AcademicLevel academicLevel) {
        return (academicLevel == null) ? null : academicLevel.getLevel();
    }

    @Override
    public AcademicLevel convertToEntityAttribute(Integer dbData) {
        return (dbData == null) ? null : AcademicLevel.fromValue(dbData);
    }
}
