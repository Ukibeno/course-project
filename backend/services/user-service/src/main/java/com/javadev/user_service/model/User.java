package com.javadev.user_service.model;
import com.javadev.common_library.converter.AcademicLevelConverter;
import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import com.javadev.common_library.enums.UserRole;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.Set;
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    private String firstName;

    private String lastName;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private UserRole role;

    @Convert(converter = AcademicLevelConverter.class)
    @Column(name = "academic_level", columnDefinition = "integer")
    private AcademicLevel academicLevel;

    @Enumerated(EnumType.STRING)
    private Semester semester;

    @Column(nullable = true) // Added: Can be null if not a student
    private String currentAcademicYear;

    @Column(unique = true)
    private String matriculationNumber; // Only for students

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

}
