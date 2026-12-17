package com.eventx.service;

import com.eventx.dto.DtoModels.*;
import com.eventx.entity.*;
import com.eventx.exception.ApiException;
import com.eventx.repository.*;
import com.razorpay.*;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PaymentService {
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final BookingService bookingService;
    private final RazorpayClient razorpayClient;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Transactional
    public Map<String, Object> processDemoPayment(String userEmail, DemoPaymentRequest req) {
        Booking booking = validatePayableBooking(req.getBookingId(), userEmail);

        if (!req.isSimulateSuccess()) {
            Payment failed = Payment.builder()
                    .booking(booking)
                    .paymentMethod(Payment.PaymentMethod.DEMO)
                    .paymentReference("DEMO-FAIL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .amount(booking.getTotalAmount())
                    .paymentStatus(Payment.PaymentStatus.FAILED)
                    .createdAt(LocalDateTime.now())
                    .build();
            paymentRepository.save(failed);
            throw new ApiException(HttpStatus.PAYMENT_REQUIRED, "Simulated demo payment failed.");
        }

        Payment payment = Payment.builder()
                .booking(booking)
                .paymentMethod(Payment.PaymentMethod.DEMO)
                .paymentReference("DEMO-PAY-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase())
                .amount(booking.getTotalAmount())
                .paymentStatus(Payment.PaymentStatus.SUCCESS)
                .createdAt(LocalDateTime.now())
                .build();
        paymentRepository.save(payment);
        bookingService.confirmBookingAndGenerateTickets(booking);

        return Map.of("success", true, "bookingReference", booking.getBookingReference(), "paymentReference", payment.getPaymentReference());
    }

    @Transactional
    public Map<String, Object> createRazorpayOrder(String userEmail, Long bookingId) throws RazorpayException {
        Booking booking = validatePayableBooking(bookingId, userEmail);
        int amountInPaise = booking.getTotalAmount().multiply(BigDecimal.valueOf(100)).intValue();

        JSONObject orderReq = new JSONObject();
        orderReq.put("amount", amountInPaise);
        orderReq.put("currency", "INR");
        orderReq.put("receipt", booking.getBookingReference());

        Order order = razorpayClient.orders.create(orderReq);
        String orderId = order.get("id");

        Payment payment = Payment.builder()
                .booking(booking)
                .paymentMethod(Payment.PaymentMethod.RAZORPAY)
                .paymentReference("PENDING-" + orderId)
                .razorpayOrderId(orderId)
                .amount(booking.getTotalAmount())
                .paymentStatus(Payment.PaymentStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();
        paymentRepository.save(payment);

        return Map.of(
                "orderId", orderId,
                "amount", amountInPaise,
                "currency", "INR",
                "keyId", razorpayKeyId,
                "bookingReference", booking.getBookingReference()
        );
    }

    @Transactional
    public Map<String, Object> verifyRazorpayPayment(String userEmail, RazorpayVerifyRequest req) {
        Booking booking = validatePayableBooking(req.getBookingId(), userEmail);
        Payment payment = paymentRepository.findByRazorpayOrderId(req.getRazorpayOrderId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order record not found"));

        String payload = req.getRazorpayOrderId() + "|" + req.getRazorpayPaymentId();
        String expectedSignature = hmacSha256(payload, razorpayKeySecret);

        if (!expectedSignature.equals(req.getRazorpaySignature())) {
            payment.setPaymentStatus(Payment.PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid Razorpay payment signature");
        }

        payment.setPaymentReference(req.getRazorpayPaymentId());
        payment.setPaymentStatus(Payment.PaymentStatus.SUCCESS);
        paymentRepository.save(payment);
        bookingService.confirmBookingAndGenerateTickets(booking);

        return Map.of("success", true, "bookingReference", booking.getBookingReference(), "paymentId", req.getRazorpayPaymentId());
    }

    private Booking validatePayableBooking(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
        if (!booking.getUser().getEmail().equals(userEmail)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Booking ownership mismatch");
        }
        if (paymentRepository.existsByBookingIdAndPaymentStatus(bookingId, Payment.PaymentStatus.SUCCESS)) {
            throw new ApiException(HttpStatus.CONFLICT, "Booking is already paid");
        }
        if (booking.getBookingStatus() != Booking.BookingStatus.PENDING ||
                (booking.getExpiresAt() != null && booking.getExpiresAt().isBefore(LocalDateTime.now()))) {
            throw new ApiException(HttpStatus.GONE, "Booking reservation has expired");
        }
        return booking;
    }

    private String hmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] raw = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : raw) hex.append(String.format("%02x", b));
            return hex.toString();
        } catch (Exception e) {
            throw new RuntimeException("HMAC calculation failed", e);
        }
    }
}
