package com.javadev.apigateway.filter;

import com.javadev.apigateway.service.JwtValidationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;

@Component
@Slf4j
@RequiredArgsConstructor
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    private final JwtValidationService jwtValidationService;

    // Public endpoints that don't require authentication
    private final List<String> publicPaths = List.of(
            "/api/v1/auth",
            "/swagger-ui/index.html",
            "/swagger-ui",
            "/webjars",
            "/v3/api-docs",
            "/actuator"
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getPath().value();

        log.info("Processing request for path: {}", path);

        // Debug: Log all headers
        log.debug("Request headers: {}", request.getHeaders());

        // Check if the path is public
        if (isPublicPath(path)) {
            log.info("Public path detected: {}, skipping authentication", path);
            return chain.filter(exchange);
        }

        // Extract JWT token
        String token = extractToken(request);

        if (!StringUtils.hasText(token)) {
            log.warn("No JWT token found in request to protected path: {}. Authorization header: {}",
                    path, request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION));
            return onError(exchange, "Missing authentication token", HttpStatus.UNAUTHORIZED);
        }

        log.info("Extracted token (first 20 chars): {}...", token.length() > 20 ? token.substring(0, 20) : token);

        // Validate JWT token with specific error handling
        try {
            if (!jwtValidationService.validateToken(token)) {
                log.warn("JWT validation returned false for path: {}", path);
                return onError(exchange, "Invalid authentication token", HttpStatus.UNAUTHORIZED);
            }

            // Extract user information and add to headers for downstream services
            String username = jwtValidationService.extractUsername(token);
            String userId = jwtValidationService.extractUserId(token);
            String authorities = jwtValidationService.extractAuthorities(token);

            log.info("Valid token for user: {} (ID: {}) accessing path: {}", username, userId, path);

            // Add user context to headers for downstream services
            ServerHttpRequest mutatedRequest = request.mutate()
                    .headers(headers -> {
                        headers.add("X-User-Id", userId);
                        headers.add("X-Username", username);
                        headers.add("X-User-Authorities", authorities);
                    })
                    .build();

            return chain.filter(exchange.mutate().request(mutatedRequest).build());

        } catch (io.jsonwebtoken.ExpiredJwtException e) {
            log.error("JWT token expired: {}", e.getMessage());
            return onError(exchange, "Token expired", HttpStatus.UNAUTHORIZED);
        } catch (io.jsonwebtoken.SignatureException e) {
            log.error("JWT signature validation failed: {}", e.getMessage());
            return onError(exchange, "Invalid token signature", HttpStatus.UNAUTHORIZED);
        } catch (io.jsonwebtoken.MalformedJwtException e) {
            log.error("Malformed JWT token: {}", e.getMessage());
            return onError(exchange, "Malformed token", HttpStatus.UNAUTHORIZED);
        } catch (Exception e) {
            log.error("Unexpected error validating JWT token for path {}: {} - {}", path, e.getClass().getSimpleName(), e.getMessage(), e);
            return onError(exchange, "Authentication failed: " + e.getMessage(), HttpStatus.UNAUTHORIZED);
        }
    }

    private boolean isPublicPath(String path) {
        boolean isPublic = publicPaths.stream().anyMatch(path::startsWith);
        log.debug("Path {} is public: {}", path, isPublic);
        return isPublic;
    }

    private String extractToken(ServerHttpRequest request) {
        String bearerToken = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        log.debug("Raw Authorization header: {}", bearerToken);

        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            String token = bearerToken.substring(7);
            log.debug("Extracted token length: {}", token.length());
            return token;
        }

        log.debug("No valid Bearer token found in Authorization header");
        return null;
    }

    private Mono<Void> onError(ServerWebExchange exchange, String message, HttpStatus httpStatus) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(httpStatus);
        response.getHeaders().add("Content-Type", "application/json");

        String body = String.format("{\"error\":\"%s\",\"status\":%d,\"path\":\"%s\"}",
                message, httpStatus.value(), exchange.getRequest().getPath().value());

        log.error("Authentication error: {} for path: {}", message, exchange.getRequest().getPath().value());

        return response.writeWith(Mono.just(response.bufferFactory().wrap(body.getBytes())));
    }

    @Override
    public int getOrder() {
        return -1; // High precedence
    }
}