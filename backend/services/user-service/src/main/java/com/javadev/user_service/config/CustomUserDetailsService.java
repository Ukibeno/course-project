package com.javadev.user_service.config;

import com.javadev.security_library.models.UserPrincipal;
import com.javadev.user_service.exception.AccountLockedException;
import com.javadev.user_service.exception.EmailNotVerifiedException;
import com.javadev.user_service.exception.UserNotFoundException;
import com.javadev.user_service.model.User;
import com.javadev.user_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException { // <-- CORRECTED: Changed parameter name
        log.debug("Attempting to load user: {}", identifier);

        User user = findUserByIdentifier(identifier);

        log.debug("Successfully loaded user: {} with email: {}", user.getUsername(), user.getEmail());

        // CORRECTED: Pass the missing parameters
        return UserPrincipal.create(
                user.getId(),
                user.getUsername(),
                user.getPassword(),
                user.getEmail(),
                user.getMatriculationNumber(),
                user.getRole()
        );
    }

    private User findUserByIdentifier(String identifier) {
        // Try to find by username or email first
        return userRepository.findByUsernameOrEmail(identifier, identifier)
                .or(() -> {
                    // If not found, try by matriculation number
                    log.debug("User not found by username/email, trying matriculation number: {}", identifier);
                    return userRepository.findByMatriculationNumber(identifier);
                })
                .orElseThrow(() -> {
                    log.warn("User not found with identifier: {}", identifier);
                    return new UsernameNotFoundException("User not found with username, email, or matriculation number: " + identifier);
                });
    }

    @Transactional(readOnly = true)
    public UserDetails loadUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException("User not found with id: " + id));

        // CORRECTED: Pass the missing parameters
        return UserPrincipal.create(
                user.getId(),
                user.getUsername(),
                user.getPassword(),
                user.getEmail(),
                user.getMatriculationNumber(),
                user.getRole()
        );
    }
}