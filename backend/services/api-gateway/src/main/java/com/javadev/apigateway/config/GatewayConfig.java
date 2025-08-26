package com.javadev.apigateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.cloud.gateway.support.ServerWebExchangeUtils;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.net.URI;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                // User Service
                .route("user-service", r -> r.path(
                        "/api/v1/auth/**",
                        "/api/v1/users/**",
                        "/api/internal/users/**"
                ).uri("lb://user-service"))

                // Course Service
                .route("course-service", r -> r.path(
                        "/api/v1/courses/**",
                        "/api/internal/courses/**"
                ).uri("lb://course-service"))

                // Enrollment Service
                .route("enrollment-service", r -> r.path(
                        "/api/v1/enrollments/**",
                        "/api/internal/enrollments/**"
                ).uri("lb://enrollment-service"))

                // Payment Service
                .route("payment-service", r -> r.path(
                        "/api/v1/payments/**",
                        "/api/internal/payments/**"
                ).uri("lb://payment-service"))

                // Review Service
                .route("review-service", r -> r.path(
                        "/api/v1/reviews/**",
                        "/api/internal/reviews/**"
                ).uri("lb://review-service"))

                // OpenAPI Documentation Routes - Individual service routes
                .route("user-service-docs", r -> r.path("/v3/api-docs/user-service")
                        .filters(f -> f.rewritePath("/v3/api-docs/user-service", "/v3/api-docs"))
                        .uri("lb://user-service"))

                .route("course-service-docs", r -> r.path("/v3/api-docs/course-service")
                        .filters(f -> f.rewritePath("/v3/api-docs/course-service", "/v3/api-docs"))
                        .uri("lb://course-service"))

                .route("enrollment-service-docs", r -> r.path("/v3/api-docs/enrollment-service")
                        .filters(f -> f.rewritePath("/v3/api-docs/enrollment-service", "/v3/api-docs"))
                        .uri("lb://enrollment-service"))

                .route("payment-service-docs", r -> r.path("/v3/api-docs/payment-service")
                        .filters(f -> f.rewritePath("/v3/api-docs/payment-service", "/v3/api-docs"))
                        .uri("lb://payment-service"))

                .route("review-service-docs", r -> r.path("/v3/api-docs/review-service")
                        .filters(f -> f.rewritePath("/v3/api-docs/review-service", "/v3/api-docs"))
                        .uri("lb://review-service"))

                .build();
    }
}
