package com.javadev.paymentservice.model;


import com.javadev.common_library.converter.AcademicLevelConverter;
import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import com.javadev.paymentservice.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String paymentId;

    @Column(nullable = false)
    private Long userId;

    @Convert(converter = AcademicLevelConverter.class)
    @Column(name = "academic_level", nullable = false)
    private AcademicLevel academicLevel;

    @Enumerated(EnumType.STRING)
    @Column(name = "semester", nullable = false)
    private Semester semester;

    @Column(nullable = false)
    private Long amount; // In cents

    @Column(nullable = false)
    private String currency;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;


    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime paidAt;

    @Column(unique = true)
    private String stripePaymentIntentId;
}