//package com.javadev.apigateway.filter;
//
//import com.javadev.common_library.dto.ApiResponseWrapper;
//import com.fasterxml.jackson.core.JsonProcessingException;
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.javadev.security_library.jwt.JwtService;
//import io.jsonwebtoken.ExpiredJwtException;
//import io.jsonwebtoken.MalformedJwtException;
//import io.jsonwebtoken.SignatureException;
//import io.jsonwebtoken.UnsupportedJwtException;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.cloud.gateway.filter.GatewayFilter;
//import org.springframework.cloud.gateway.filter.GatewayFilterChain;
//import org.springframework.core.io.buffer.DataBuffer;
//import org.springframework.core.io.buffer.DataBufferFactory;
//import org.springframework.http.HttpHeaders;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.MediaType;
//import org.springframework.http.server.reactive.ServerHttpRequest;
//import org.springframework.http.server.reactive.ServerHttpResponse;
//import org.springframework.stereotype.Component;
//import org.springframework.web.server.ServerWebExchange;
//import reactor.core.publisher.Mono;
//
//import java.nio.charset.StandardCharsets;
//import java.util.List;
//import java.util.function.Predicate;
//
//@Component
//@Slf4j
//@RequiredArgsConstructor
//public class JwtAuthenticationGatewayFilter implements GatewayFilter {
//
//    private final ObjectMapper objectMapper;
//    private final JwtService jwtService;
//
//    // Define paths that do NOT require JWT authentication (public endpoints)
//    private static final List<String> OPEN_API_ENDPOINTS = List.of(
//            "/api/auth/login",
//            "/api/auth/register",
//            "/api/auth/verify-email",
//            "/api/auth/refresh-token",
//            "/api/auth/forgot-password",
//            "/api/auth/reset-password",
//            "/eureka/**", // Eureka dashboard endpoints
//            "/actuator/**", // Spring Boot Actuator endpoints
//            "/swagger-ui.html", // Swagger UI itself
//            "/swagger-ui/**",
//            "/v3/api-docs/**",
//            "/webjars/**"
//    );
//
//    @Override
//    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
//        ServerHttpRequest request = exchange.getRequest();
//        String path = request.getPath().value();
//
//        // Check if the request path is in the list of open (non-secured) endpoints
//        Predicate<String> isSecured = r -> OPEN_API_ENDPOINTS.stream()
//                .noneMatch(uri -> path.startsWith(uri.replace("**", "")));
//
//        if (!isSecured.test(path)) {
//            log.debug("Path {} is an open endpoint, skipping JWT validation.", path);
//            return chain.filter(exchange);
//        }
//
//        // For secured paths, check for Authorization header
//        if (!request.getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
//            log.warn("Missing Authorization header for secured endpoint: {}", path);
//            return onError(exchange, "Missing Authorization header", HttpStatus.UNAUTHORIZED);
//        }
//
//        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
//        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
//            log.warn("Invalid Authorization header format for secured endpoint: {}", path);
//            return onError(exchange, "Invalid Authorization header format", HttpStatus.UNAUTHORIZED);
//        }
//
//        String token = authHeader.substring(7); // Extract JWT
//
//        // Perform shallow JWT validation at the Gateway using JwtService
//        try {
//            jwtService.validateToken(token); // This will re-throw specific exceptions if invalid
//
//            // --- UNCOMMENTED BLOCK START ---
//            // Optional: If validation passes, extract user info and add to headers
//            // for downstream services to consume without re-parsing the token.
//            // This is a key part of the "hybrid" approach where the gateway enriches requests.
//            String username = jwtService.extractUsername(token);
//            // Assuming userId is a Long and matriculationNumber is a String in your JWT claims
//            Long userId = jwtService.extractClaim(token, claims -> claims.get("userId", Long.class));
//            String matriculationNumber = jwtService.extractClaim(token, claims -> claims.get("matriculationNumber", String.class));
//
//            // Extract authorities as a comma-separated string (as stored in JWT)
//            String authorities = jwtService.extractClaim(token, claims -> claims.get("authorities", String.class));
//
//
//            ServerHttpRequest modifiedRequest = request.mutate()
//                    .header("X-User-Username", username)
//                    .header("X-User-Id", String.valueOf(userId))
//                    .header("X-User-Matriculation-Number", matriculationNumber)
//                    .header("X-User-Authorities", authorities) // Add authorities header
//                    .build();
//
//            log.debug("JWT token validated and request enriched for user: {}", username);
//            return chain.filter(exchange.mutate().request(modifiedRequest).build());
//            // --- UNCOMMENTED BLOCK END ---
//
//        } catch (ExpiredJwtException e) {
//            log.error("Expired JWT token for path {}: {}", path, e.getMessage());
//            return onError(exchange, "Expired JWT token", HttpStatus.UNAUTHORIZED);
//        } catch (SignatureException e) {
//            log.error("Invalid JWT signature for path {}: {}", path, e.getMessage());
//            return onError(exchange, "Invalid JWT signature", HttpStatus.UNAUTHORIZED);
//        } catch (MalformedJwtException | UnsupportedJwtException | IllegalArgumentException e) {
//            log.error("Malformed, unsupported, or invalid JWT token for path {}: {}", path, e.getMessage());
//            return onError(exchange, "Invalid JWT token", HttpStatus.UNAUTHORIZED);
//        }
//    }
//
//    private Mono<Void> onError(ServerWebExchange exchange, String err, HttpStatus httpStatus) {
//        ServerHttpResponse response = exchange.getResponse();
//        response.setStatusCode(httpStatus);
//        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
//
//        ApiResponseWrapper<Void> apiResponse = ApiResponseWrapper.error(err, httpStatus);
//
//        DataBufferFactory dataBufferFactory = response.bufferFactory();
//        try {
//            byte[] bytes = objectMapper.writeValueAsBytes(apiResponse);
//            DataBuffer buffer = dataBufferFactory.wrap(bytes);
//            return response.writeWith(Mono.just(buffer));
//        } catch (JsonProcessingException e) {
//            log.error("Error writing error response: {}", e.getMessage());
//            return response.setComplete();
//        }
//    }
//}