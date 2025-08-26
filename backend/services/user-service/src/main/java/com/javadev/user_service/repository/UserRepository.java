package com.javadev.user_service.repository;


import com.javadev.common_library.enums.UserRole;
import com.javadev.user_service.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    @Query("SELECT u FROM User u WHERE LOWER(u.matriculationNumber) = LOWER(:matriculationNumber) AND u.role = 'STUDENT'")
    Optional<User> findByMatriculationNumber(String matriculationNumber);

    Optional<User> findByUsernameOrEmailOrMatriculationNumber(String username, String email, String matriculationNumber);
    Optional<User> findByUsernameOrEmail(String username, String email);
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
    List<User> findByRole(UserRole role);

}
