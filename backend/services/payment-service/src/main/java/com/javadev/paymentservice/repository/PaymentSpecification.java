package com.javadev.paymentservice.repository;

import com.javadev.paymentservice.enums.PaymentStatus;
import com.javadev.paymentservice.model.Payment;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Component;
import java.util.ArrayList;
import java.util.List;

@Component
public class PaymentSpecification {

    public Specification<Payment> getPayments(String paymentId, Long userId, String academicLevel, String semester, PaymentStatus status) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (paymentId != null && !paymentId.isBlank()) {
                predicates.add(criteriaBuilder.equal(root.get("paymentId"), paymentId));
            }
            if (userId != null) {
                // BUG FIX: The field in the Payment entity is 'userId', not 'studentId'.
                predicates.add(criteriaBuilder.equal(root.get("userId"), userId));
            }
            if (academicLevel != null && !academicLevel.isBlank()) {
                predicates.add(criteriaBuilder.equal(root.get("academicLevel"), academicLevel));
            }
            if (semester != null && !semester.isBlank()) {
                predicates.add(criteriaBuilder.equal(root.get("semester"), semester));
            }
            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}