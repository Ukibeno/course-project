package com.javadev.user_service.validation;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;
import java.lang.annotation.*;

import com.javadev.common_library.utils.ValidationUtils; // Use shared utility

@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = PasswordValidator.PasswordConstraintValidator.class)
@Documented
public @interface PasswordValidator {
    String message() default "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one digit, and one special character.";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};

    class PasswordConstraintValidator implements ConstraintValidator<PasswordValidator, String> {
        @Override
        public boolean isValid(String password, ConstraintValidatorContext context) {
            return ValidationUtils.isStrongPassword(password); // Delegate to shared utility
        }
    }
}
