package com.javadev.security_library.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.javadev.common_library.enums.UserRole;
// REMOVED: Import com.javadev.user_service.entity.User
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Schema(description = "Represents the authenticated user's principal details for Spring Security.")
@Getter
@Setter
public class UserPrincipal implements UserDetails {

    private Long id;
    private String username;

    @JsonIgnore
    private String email;

    private String matriculationNumber;

    @JsonIgnore
    private String password;

    private UserRole role;

    private Collection<? extends GrantedAuthority> authorities;


    private UserPrincipal(Long id, String username, String email, String password, String matriculationNumber, UserRole role) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
        this.matriculationNumber = matriculationNumber;
        this.role = role;
        this.authorities = role.getAuthorities();
    }

    public UserPrincipal(Long id, String username, String email, String matriculationNumber, UserRole role, Collection<? extends GrantedAuthority> authorities) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = ""; // Password is not needed or trusted from headers
        this.matriculationNumber = matriculationNumber;
        this.role = role;
        this.authorities = authorities; // Use the authorities provided directly from the header
    }

    // CORRECTED: The create method now has a universal signature
    public static UserPrincipal create(Long id, String username, String password, String email, String matriculationNumber, UserRole role) {
        return new UserPrincipal(id, username, email, password, matriculationNumber, role);
    }

    // REMOVED: The create method that took a User entity is removed to break the dependency


    @Override public boolean isAccountNonExpired() { return true; }

    @Override public boolean isCredentialsNonExpired() { return true; }


    @Override public Collection<? extends GrantedAuthority> getAuthorities() { return this.authorities; }
    @Override public String getPassword() { return this.password; }
    @Override public String getUsername() { return this.username; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof UserPrincipal that)) return false;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}