package com.javadev.user_service;

import com.javadev.common_library.config.OpenApiConfig;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Import;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableDiscoveryClient
@ComponentScan(basePackages = {
		"com.javadev.user_service",
		"com.javadev.common_library",
		"com.javadev.security_library",

})
@EnableJpaRepositories(basePackages = "com.javadev.user_service.repository") // Explicitly tell Spring where to find your repositories
@EntityScan(basePackages = "com.javadev.user_service.model") // ✅ Needed to locate @Entity classes if they're outside main package
@OpenAPIDefinition(
		info = @Info(
				title = "User Service API",
				version = "1.0",
				description = "API endpoints for user authentication and management in the Student Course System."
		),
		servers = {
				@Server(url = "http://localhost:8080", description = "API Gateway URL (Development/Local)"),
				@Server(url = "http://user-service:8081", description = "Direct User Service URL (Internal/Testing)")
		}
)
@SecurityScheme(
		name = "bearerAuth",
		type = SecuritySchemeType.HTTP,
		scheme = "bearer",
		bearerFormat = "JWT",
		description = "JWT authentication using Bearer token (e.g., 'Bearer <token>')"
)
@Import(OpenApiConfig.class) // <-- ADD THIS LINE
public class UserServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(UserServiceApplication.class, args);
	}
}
