package com.eventx.repository;

import com.eventx.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);
    boolean existsByBookingIdAndPaymentStatus(Long bookingId, Payment.PaymentStatus status);
}
