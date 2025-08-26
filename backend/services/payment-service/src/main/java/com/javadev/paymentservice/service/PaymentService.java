package com.javadev.paymentservice.service;

import com.javadev.common_library.enums.AcademicLevel;
import com.javadev.common_library.enums.Semester;
import com.javadev.paymentservice.client.EnrollmentServiceClient;
import com.javadev.paymentservice.client.UserServiceClient;
import com.javadev.paymentservice.dto.PaymentStatusDto;
import com.javadev.paymentservice.dto.UserProfileDto;
import com.javadev.paymentservice.dto.response.PaymentInitiationResponseDto;
import com.javadev.paymentservice.dto.response.PaymentResponseDto;
import com.javadev.paymentservice.enums.PaymentStatus;
import com.javadev.paymentservice.exception.PaymentAlreadyExistsException;
import com.javadev.paymentservice.exception.ResourceNotFoundException;
import com.javadev.paymentservice.mapper.PaymentMapper;
import com.javadev.paymentservice.model.Payment;
import com.javadev.paymentservice.repository.PaymentRepository;
import com.javadev.paymentservice.repository.PaymentSpecification;
import com.javadev.security_library.models.UserPrincipal;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.model.checkout.Session;
import com.stripe.param.PaymentIntentCreateParams;
import com.stripe.param.checkout.SessionCreateParams;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final UserServiceClient userServiceClient;
    private final PaymentMapper paymentMapper;
    private final PaymentSpecification paymentSpecification;
    private final EnrollmentServiceClient enrollmentServiceClient; // <-- 2. INJECT THE CLIENT

    @Value("${stripe.api.key}")
    private String stripeSecretKey;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }

    @Transactional
    public PaymentInitiationResponseDto initiatePayment(UserPrincipal currentUser) {
        Long userId = currentUser.getId();
        log.info("Initiating payment for user ID: {}", userId);

        UserProfileDto student;
        try {
            log.debug("Fetching user profile for ID: {}", userId);
            Mono<UserProfileDto> userMono = userServiceClient.getUserById(userId);
            student = userMono.block();
            log.debug("User service response: {}", student);
        } catch (Exception e) {
            log.error("Error fetching user profile for ID {}: {}", userId, e.getMessage(), e);
            throw new ResourceNotFoundException("Unable to fetch student profile for user ID: " + userId);
        }

        if (student == null) {
            log.error("User profile is null for ID: {}", userId);
            throw new ResourceNotFoundException("Student profile not found for user ID: " + userId);
        }

        // --- THIS IS THE FIX ---
        // Keep these variables as their correct enum types. Do not convert them to String.
        AcademicLevel academicLevel = student.getAcademicLevel();
        Semester semester = student.getSemester();

        if (academicLevel == null || semester == null) {
            log.error("Student {} has missing academic info - Level: {}, Semester: {}",
                    student.getUserId(), academicLevel, semester);
            throw new IllegalStateException("Student's academic level or semester is not set.");
        }

        log.info("Processing payment for user {} - Level: {}, Semester: {}", userId, academicLevel, semester);

        // This check now correctly uses the enum types
        if (paymentRepository.existsByUserIdAndAcademicLevelAndSemesterAndStatus(
                userId, academicLevel, semester, PaymentStatus.COMPLETED)) {
            throw new PaymentAlreadyExistsException("A completed payment already exists for this session.");
        }

        long amount = getFeeForSemester();
        String currency = "NGN";
        String paymentId = UUID.randomUUID().toString();

        // Stripe Checkout Logic
        Map<String, String> metadata = new HashMap<>();
        metadata.put("payment_id", paymentId);
        metadata.put("user_id", userId.toString());
        // Stripe metadata requires strings, so we convert them to strings here using .name()
        metadata.put("academic_level", academicLevel.name());
        metadata.put("semester", semester.name());

        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setSuccessUrl(frontendUrl + "/payment/success?payment_id=" + paymentId + "&status=success")
                .setCancelUrl(frontendUrl + "/payment/cancel")
                .putAllMetadata(metadata)
                .addLineItem(SessionCreateParams.LineItem.builder()
                        .setQuantity(1L)
                        .setPriceData(SessionCreateParams.LineItem.PriceData.builder()
                                .setCurrency(currency)
                                .setUnitAmount(amount)
                                .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                        .setName("Nacos Fee for " + academicLevel.name()  + " " + semester.name())
                                        .build())
                                .build())
                        .build())
                .build();

        Session session;
        try {
            session = Session.create(params);
            log.info("Created Stripe session: {}", session.getId());
        } catch (StripeException e) {
            log.error("Stripe error creating Checkout Session: {}", e.getMessage(), e);
            throw new RuntimeException("Could not initiate payment: " + e.getMessage());
        }

        // The builder now receives the correct enum types, which resolves the error.
        Payment payment = Payment.builder()
                .paymentId(paymentId)
                .userId(userId)
                .academicLevel(academicLevel)
                .semester(semester)
                .amount(amount)
                .currency(currency.toUpperCase())
                .status(PaymentStatus.PENDING)
                .stripePaymentIntentId(session.getPaymentIntent())
                .build();

        payment = paymentRepository.save(payment);
        log.info("Created PENDING payment record {} for user {}", payment.getPaymentId(), userId);

        return PaymentInitiationResponseDto.builder()
                .paymentId(payment.getPaymentId())
                .checkoutUrl(session.getUrl())
                .amount(payment.getAmount())
                .currency(payment.getCurrency())
                .build();
    }

    @Transactional
    public PaymentResponseDto confirmPayment(String paymentId) {
        log.info("Confirming payment with ID: {}", paymentId);

        Payment payment = paymentRepository.findByPaymentId(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found for ID: " + paymentId));

        // Idempotency check
        if (payment.getStatus() == PaymentStatus.COMPLETED) {
            log.warn("Payment {} has already been confirmed.", paymentId);
            return enrichPaymentResponse(payment);
        }
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaidAt(LocalDateTime.now());
        payment = paymentRepository.save(payment);
        log.info("Payment {} successfully confirmed and marked as COMPLETED.", paymentId);

        try {
            enrollmentServiceClient.unlockEnrollmentsForUser(payment.getUserId());
            log.info("Successfully unlocked enrollments for user {} after payment {}",
                    payment.getUserId(), paymentId);
        } catch (Exception e) {
            log.warn("Failed to unlock enrollments for user {} after payment confirmation: {}",
                    payment.getUserId(), e.getMessage());
        }
        return enrichPaymentResponse(payment);
    }

    @Transactional(readOnly = true)
    public boolean hasActivePaymentForSession(Long userId, AcademicLevel academicLevel, Semester semester) {
        return paymentRepository.existsByUserIdAndAcademicLevelAndSemesterAndStatus(
                userId, academicLevel, semester, PaymentStatus.COMPLETED);
    }

    @Transactional(readOnly = true)
    public PaymentStatusDto getPaymentStatus(String paymentId) {
        log.info("Fetching payment status for payment ID: {}", paymentId);

        Payment payment = paymentRepository.findByPaymentId(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + paymentId));

        boolean canEnroll = determineEnrollmentEligibility(payment);

        PaymentStatusDto statusDto = new PaymentStatusDto();
        statusDto.setUserId(payment.getUserId());
        statusDto.setHasActivePayment(payment.getStatus() == PaymentStatus.COMPLETED);
        statusDto.setDetails(buildPaymentStatusDetails(payment, canEnroll));

        log.debug("Payment status for {}: hasActivePayment={}, details={}",
                paymentId, statusDto.isHasActivePayment(), statusDto.getDetails());

        return statusDto;
    }

    private String buildPaymentStatusDetails(Payment payment, boolean canEnroll) {
        return String.format("Payment %s for %s %s - Status: %s, Amount: %d %s, Can Enroll: %s",
                payment.getPaymentId(),
                payment.getAcademicLevel(),
                payment.getSemester(),
                payment.getStatus(),
                payment.getAmount(),
                payment.getCurrency(),
                canEnroll ? "Yes" : "No");
    }
    private boolean determineEnrollmentEligibility(Payment payment) {
        // First check - payment must be completed
        if (payment.getStatus() != PaymentStatus.COMPLETED) {
            log.debug("Payment {} not completed, enrollment not allowed", payment.getPaymentId());
            return false;
        }

        // Second check - verify with enrollment service if possible
        try {
            boolean hasUnlockedEnrollments = enrollmentServiceClient.verifyEnrollmentStatus(payment.getUserId());
            log.debug("User {} enrollment verification: {}", payment.getUserId(), hasUnlockedEnrollments);
            return hasUnlockedEnrollments;
        } catch (Exception e) {
            log.warn("Could not verify enrollment status for user {}, assuming enrollment available",
                    payment.getUserId());
            // Fall back to allowing enrollment if verification fails but payment is completed
            return true;
        }
    }

    @Transactional(readOnly = true)
    public PaymentStatusDto getCurrentSessionPaymentStatus(UserPrincipal currentUser) {
        Long userId = currentUser.getId();
        log.info("Checking current session payment status for user ID: {}", userId);

        PaymentStatusDto statusDto = new PaymentStatusDto();
        statusDto.setUserId(userId);

        try {
            // Get user profile for academic info
            UserProfileDto user = userServiceClient.getUserById(userId).block();
            if (user == null) {
                statusDto.setHasActivePayment(false);
                statusDto.setDetails("User profile not found");
                return statusDto;
            }

            AcademicLevel academicLevel = user.getAcademicLevel();
            Semester semester = user.getSemester();

            // Find active payment for current session
            Optional<Payment> activePayment = paymentRepository
                    .findByUserIdAndAcademicLevelAndSemesterAndStatus(
                            userId, academicLevel, semester, PaymentStatus.COMPLETED);

            if (activePayment.isPresent()) {
                Payment payment = activePayment.get();
                boolean canEnroll = determineEnrollmentEligibility(payment);

                statusDto.setHasActivePayment(true);
                statusDto.setDetails(buildPaymentStatusDetails(payment, canEnroll));
            } else {
                statusDto.setHasActivePayment(false);
                statusDto.setDetails("No active payment found for " + academicLevel + " " + semester);
            }

        } catch (Exception e) {
            log.error("Error checking payment status for user {}: {}", userId, e.getMessage());
            statusDto.setHasActivePayment(false);
            statusDto.setDetails("Error checking payment status: " + e.getMessage());
        }

        return statusDto;
    }



    @Transactional(readOnly = true)
    public Page<PaymentResponseDto> searchPayments(String matricNo, String paymentId, String academicLevel, String semester, PaymentStatus status, Pageable pageable) {
        Long studentId = null;
        if (matricNo != null && !matricNo.isBlank()) {
            log.debug("Searching for student with matric number: {}", matricNo);
            try {
                UserProfileDto student = userServiceClient.getUserByMatricNo(matricNo).block();
                if (student != null) {
                    studentId = student.getUserId();
                    log.debug("Found student ID {} for matric {}", studentId, matricNo);
                } else {
                    log.warn("No student found with matric number: {}", matricNo);
                    return new PageImpl<>(Collections.emptyList(), pageable, 0);
                }
            } catch (Exception e) {
                log.error("Error fetching student by matric {}: {}", matricNo, e.getMessage(), e);
                return new PageImpl<>(Collections.emptyList(), pageable, 0);
            }
        }

        Specification<Payment> spec = paymentSpecification.getPayments(paymentId, studentId, academicLevel, semester, status);
        Page<Payment> payments = paymentRepository.findAll(spec, pageable);

        return enrichPage(payments);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponseDto> getAllPaymentHistories() {
        log.info("Fetching all payment histories");
        List<Payment> payments = paymentRepository.findAll();
        log.info("Found {} payment records", payments.size());

        return payments.stream()
                .map(payment -> {
                    try {
                        return enrichPaymentResponse(payment);
                    } catch (Exception e) {
                        log.error("Error enriching payment {} for user {}: {}",
                                payment.getPaymentId(), payment.getUserId(), e.getMessage());
                        // Return basic payment info without user details if user fetch fails
                        return paymentMapper.toDto(payment);
                    }
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PaymentResponseDto> getPaymentHistory(Long userId) {
        log.info("Fetching payment history for user ID: {}", userId);
        List<Payment> payments = paymentRepository.findByUserIdOrderByCreatedAtDesc(userId);
        log.info("Found {} payments for user {}", payments.size(), userId);

        return payments.stream()
                .map(payment -> {
                    try {
                        return enrichPaymentResponse(payment);
                    } catch (Exception e) {
                        log.error("Error enriching payment {} for user {}: {}",
                                payment.getPaymentId(), payment.getUserId(), e.getMessage());
                        // Return basic payment info without user details if user fetch fails
                        return paymentMapper.toDto(payment);
                    }
                })
                .collect(Collectors.toList());
    }

    private Page<PaymentResponseDto> enrichPage(Page<Payment> payments) {
        List<Long> userIds = payments.getContent().stream()
                .map(Payment::getUserId)
                .distinct()
                .toList();

        if (userIds.isEmpty()) {
            return payments.map(paymentMapper::toDto);
        }

        log.debug("Fetching user details for IDs: {}", userIds);
        Map<Long, UserProfileDto> userMap = new HashMap<>();

        try {
            userMap = userServiceClient.getUsersByIds(userIds)
                    .collectMap(UserProfileDto::getUserId, Function.identity())
                    .block();
            log.debug("Successfully fetched {} user profiles", userMap != null ? userMap.size() : 0);
        } catch (Exception e) {
            log.error("Error fetching users by IDs {}: {}", userIds, e.getMessage(), e);
            // Continue with empty user map - will return payments without user details
        }

        final Map<Long, UserProfileDto> finalUserMap = userMap != null ? userMap : new HashMap<>();

        return payments.map(payment -> {
            PaymentResponseDto dto = paymentMapper.toDto(payment);
            if (finalUserMap.containsKey(payment.getUserId())) {
                dto.setUser(finalUserMap.get(payment.getUserId()));
            } else {
                log.warn("No user profile found for payment {} with user ID {}",
                        payment.getPaymentId(), payment.getUserId());
            }
            return dto;
        });
    }

    private PaymentResponseDto enrichPaymentResponse(Payment payment) {
        log.debug("Enriching payment response for payment {} with user ID {}",
                payment.getPaymentId(), payment.getUserId());

        PaymentResponseDto dto = paymentMapper.toDto(payment);

        try {
            UserProfileDto user = userServiceClient.getUserById(payment.getUserId()).block();
            if (user != null) {
                dto.setUser(user);
                log.debug("Successfully enriched payment {} with user details", payment.getPaymentId());
            } else {
                log.warn("User profile is null for payment {} with user ID {}",
                        payment.getPaymentId(), payment.getUserId());
            }
        } catch (Exception e) {
            log.error("Error fetching user profile for payment {} with user ID {}: {}",
                    payment.getPaymentId(), payment.getUserId(), e.getMessage(), e);
            // Continue without user details - payment info is still valid
        }

        return dto;
    }

    private long getFeeForSemester() {
        return 100000L; // 1,000 NGN
    }
}