package com.javadev.common_library.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/**
 * A centralized OpenAPI configuration for all microservices.
 *
 * This class defines the global security scheme (JWT Bearer Authentication)
 * that will be used across all Swagger UI documentation. By defining it here,
 * we ensure a consistent "Authorize" button and security definition for every service.
 */
@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "Student Course System API",
                version = "v1",
                description = "This documentation outlines the APIs for the Student Course System."
        ),
        // This tells Swagger UI to apply the 'bearerAuth' security scheme globally to all endpoints.
        security = @SecurityRequirement(name = "bearerAuth")
)
@SecurityScheme(
        name = "bearerAuth", // This name must match the name in the @SecurityRequirement
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT",
        description = "Enter your JWT Bearer token to authorize requests."
)
public class OpenApiConfig {
    // This class is for configuration only; the body is empty.
}
