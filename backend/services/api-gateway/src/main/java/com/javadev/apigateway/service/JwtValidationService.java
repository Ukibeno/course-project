package com.javadev.apigateway.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.io.Decoders;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.function.Function;

@Service
@Slf4j
public class JwtValidationService {

    @Value("${app.jwt.secret}")
    private String secretKey;
    private Key signingKey;

    @PostConstruct
    public void init() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        log.info("JWT validation service initialized successfully");
    }

    public boolean validateToken(String token) {
        try {
            Claims claims = extractAllClaims(token);
            log.debug("Token validation successful. Subject: {}, Expiration: {}",
                    claims.getSubject(), claims.getExpiration());
            return true;
        } catch (SignatureException e) {
            log.error("Invalid JWT signature: {}", e.getMessage());
        } catch (MalformedJwtException e) {
            log.error("Invalid JWT token: {}", e.getMessage());
        } catch (ExpiredJwtException e) {
            log.error("JWT token is expired: {}", e.getMessage());
        } catch (UnsupportedJwtException e) {
            log.error("JWT token is unsupported: {}", e.getMessage());
        } catch (IllegalArgumentException e) {
            log.error("JWT claims string is empty: {}", e.getMessage());
        } catch (Exception e) {
            log.error("Unexpected error during token validation: {}", e.getMessage());
        }
        return false;
    }

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public String extractUserId(String token) {
        return extractClaim(token, claims -> {
            Object userIdClaim = claims.get("userId");
            if (userIdClaim == null) {
                log.warn("userId claim is null in token");
                return null;
            }
            // Handle both Integer and String types
            if (userIdClaim instanceof Integer) {
                return String.valueOf(userIdClaim);
            } else if (userIdClaim instanceof Long) {
                return String.valueOf(userIdClaim);
            } else if (userIdClaim instanceof String) {
                return (String) userIdClaim;
            } else {
                log.warn("Unexpected userId claim type: {}", userIdClaim.getClass().getSimpleName());
                return userIdClaim.toString();
            }
        });
    }

    public String extractAuthorities(String token) {
        return extractClaim(token, claims -> {
            Object authoritiesClaim = claims.get("authorities");
            if (authoritiesClaim == null) {
                log.warn("authorities claim is null in token");
                return "";
            }
            // Handle different types for authorities
            if (authoritiesClaim instanceof String) {
                return (String) authoritiesClaim;
            } else {
                // If it's a list or other type, convert to string
                return authoritiesClaim.toString();
            }
        });
    }

    public String extractEmail(String token) {
        return extractClaim(token, claims -> claims.get("email", String.class));
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        try {
            Claims claims = Jwts
                    .parserBuilder()
                    .setSigningKey(signingKey)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();

            log.debug("Successfully extracted claims. Subject: {}, Claims: {}",
                    claims.getSubject(), claims.keySet());
            return claims;
        } catch (Exception e) {
            log.error("Error extracting claims from token: {}", e.getMessage());
            throw e;
        }
    }

    // Helper method to get raw claim value for debugging
    public Object getRawClaim(String token, String claimName) {
        Claims claims = extractAllClaims(token);
        return claims.get(claimName);
    }

    // Helper method to debug all claims in token
    public void debugTokenClaims(String token) {
        try {
            Claims claims = extractAllClaims(token);
            log.info("=== Token Claims Debug ===");
            log.info("Subject: {}", claims.getSubject());
            log.info("Issuer: {}", claims.getIssuer());
            log.info("Expiration: {}", claims.getExpiration());
            log.info("Issued At: {}", claims.getIssuedAt());

            claims.forEach((key, value) -> {
                if (value != null) {
                    log.info("Claim '{}': {} (type: {})", key, value, value.getClass().getSimpleName());
                } else {
                    log.info("Claim '{}': null", key);
                }
            });
            log.info("=== End Token Claims Debug ===");
        } catch (Exception e) {
            log.error("Error debugging token claims: {}", e.getMessage());
        }
    }
}