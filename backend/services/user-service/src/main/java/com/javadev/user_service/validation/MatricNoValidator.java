package com.javadev.user_service.validation;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = MatricNoValidator.MatriculationNumberConstraintValidator.class)
@Documented
public @interface MatricNoValidator {
    String message() default "Matriculation number must follow pattern like SCI20CSC009";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};

    class MatriculationNumberConstraintValidator implements ConstraintValidator<MatricNoValidator, String> {

        private static final String PATTERN = "^[a-zA-Z]{3}\\d{2}[a-zA-Z]{3}\\d{3}$";

        @Override
        public boolean isValid(String matriculationNumber, ConstraintValidatorContext context) {
            if (matriculationNumber == null || matriculationNumber.isEmpty()) {
                return true; // Defer null/blank handling to @NotBlank/@NotNull
            }

            return matriculationNumber.matches(PATTERN);
        }
    }
}

