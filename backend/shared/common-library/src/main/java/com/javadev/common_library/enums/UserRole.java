package com.javadev.common_library.enums;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.Collections;
import java.util.Set;
import java.util.stream.Collectors;

public enum UserRole {
    STUDENT(Set.of(Permission.STUDENT_READ_PROFILE, Permission.STUDENT_UPDATE_PROFILE, Permission.GRADE_VIEW_OWN, Permission.ENROLLMENT_CREATE)),
    ADMIN(Set.of(Permission.ADMIN_FULL_ACCESS)), ; // <-- CORRECTED: Changed constant to ADMIN

    private final Set<Permission> permissions;

    UserRole(Set<Permission> permissions) {
        this.permissions = permissions;
    }

    public Set<GrantedAuthority> getAuthorities() {
        Set<GrantedAuthority> authorities = permissions.stream()
                .map(permission -> new SimpleGrantedAuthority(permission.name()))
                .collect(Collectors.toSet());

        authorities.add(new SimpleGrantedAuthority("ROLE_" + this.name())); // <-- Correctly adds the ROLE_ prefix
        return authorities;
    }
    public boolean isStudent() {
        return this == UserRole.STUDENT;
    }
}