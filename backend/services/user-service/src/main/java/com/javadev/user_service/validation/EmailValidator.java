package com.javadev.user_service.validation;


import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;
import java.lang.annotation.*;

import com.javadev.common_library.utils.ValidationUtils; // Use shared utility

@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = EmailValidator.EmailConstraintValidator.class)
@Documented
public @interface EmailValidator {
    String message() default "Invalid email format";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};

    class EmailConstraintValidator implements ConstraintValidator<EmailValidator, String> {
        @Override
        public boolean isValid(String email, ConstraintValidatorContext context) {
            return ValidationUtils.isValidEmail(email); // Delegate to shared utility
        }
    }
}
