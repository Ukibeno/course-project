package com.javadev.security_library.filter;

import com.javadev.common_library.enums.UserRole;
import com.javadev.security_library.models.UserPrincipal;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Component
public class GatewayHeaderFilter extends OncePerRequestFilter {

    private static final String USER_ID_HEADER = "X-User-Id";
    private static final String USERNAME_HEADER = "X-Username";
    private static final String AUTHORITIES_HEADER = "X-User-Authorities";
    private static final String ROLE_HEADER = "X-User-Role";
    private static final String EMAIL_HEADER = "X-User-Email";
    private static final String MATRIC_HEADER = "X-Matriculation-Number";

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            filterChain.doFilter(request, response);
            return;
        }

        String userId = request.getHeader(USER_ID_HEADER);
        String username = request.getHeader(USERNAME_HEADER);
        String authoritiesStr = request.getHeader(AUTHORITIES_HEADER);
        String roleStr = request.getHeader(ROLE_HEADER);
        String email = request.getHeader(EMAIL_HEADER);
        String matricNo = request.getHeader(MATRIC_HEADER);

        if (StringUtils.hasText(userId) && StringUtils.hasText(username)) {
            try {
                Long id = Long.valueOf(userId);
                UserRole role = StringUtils.hasText(roleStr) ? UserRole.valueOf(roleStr) : UserRole.STUDENT;

                // BUG FIX: Parse the authorities string from the header into GrantedAuthority objects.
                Set<GrantedAuthority> authorities = parseAuthorities(authoritiesStr);

                // BUG FIX: Use the new constructor to create a principal with the parsed authorities.
                UserPrincipal userPrincipal = new UserPrincipal(id, username, email, matricNo, role, authorities);

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(userPrincipal, null, userPrincipal.getAuthorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);

                log.debug("Authenticated user from gateway: {}, authorities: {}", username, authorities);

            } catch (Exception e) {
                log.error("Failed to set authentication from gateway headers", e);
            }
        }

        filterChain.doFilter(request, response);
    }

    /**
     * A helper method to parse the comma-separated authorities string from the header
     * into a Set of Spring Security GrantedAuthority objects.
     */
    private Set<GrantedAuthority> parseAuthorities(String authoritiesStr) {
        if (!StringUtils.hasText(authoritiesStr)) {
            return Collections.emptySet();
        }
        return Arrays.stream(authoritiesStr.split(","))
                .map(String::trim)
                .filter(StringUtils::hasText)
                .map(SimpleGrantedAuthority::new)
                .collect(Collectors.toSet());
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        // This logic correctly skips the filter for public authentication endpoints.
        return path.startsWith("/api/v1/auth/") ||
                path.startsWith("/actuator/") ||
                path.startsWith("/internal/") ||
                path.startsWith("/swagger-ui/") ||
                path.startsWith("/v3/api-docs/");
    }
}