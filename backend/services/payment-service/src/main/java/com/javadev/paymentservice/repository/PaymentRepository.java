package com.javadev.paymentservice.repository;



import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import com.javadev.paymentservice.enums.PaymentStatus;
import com.javadev.paymentservice.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long>, JpaSpecificationExecutor<Payment> {
    Optional<Payment> findByPaymentId(String paymentId);
    List<Payment> findByUserIdOrderByCreatedAtDesc(Long userId);
    boolean existsByUserIdAndAcademicLevelAndSemesterAndStatus(Long userId, AcademicLevel academicLevel, Semester semester, PaymentStatus status);
    Optional<Payment> findByUserIdAndAcademicLevelAndSemesterAndStatus(
            Long userId, AcademicLevel academicLevel, Semester semester, PaymentStatus status);

}