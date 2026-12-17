package com.eventx.controller;

import com.eventx.dto.DtoModels.*;
import com.eventx.entity.*;
import com.eventx.exception.ApiException;
import com.eventx.repository.*;
import com.eventx.service.*;
import com.razorpay.RazorpayException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BookingAndPaymentController {
    private final BookingService bookingService;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PaymentService paymentService;

    @PostMapping("/bookings")
    public ResponseEntity<Booking> createBooking(Authentication auth, @Valid @RequestBody BookingRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.createPendingBooking(auth.getName(), req));
    }

    @GetMapping("/bookings/my")
    public List<Booking> getMyBookings(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    @GetMapping("/bookings/{id}")
    public Booking getBookingById(Authentication auth, @PathVariable Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
        if (!booking.getUser().getEmail().equals(auth.getName())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        return booking;
    }

    @PostMapping("/bookings/{id}/cancel")
    public Booking cancelBooking(Authentication auth, @PathVariable Long id) {
        return bookingService.cancelBooking(id, auth.getName());
    }

    @PostMapping("/payments/demo")
    public Map<String, Object> demoPayment(Authentication auth, @Valid @RequestBody DemoPaymentRequest req) {
        return paymentService.processDemoPayment(auth.getName(), req);
    }

    @PostMapping("/payments/razorpay/create-order")
    public Map<String, Object> createRazorpayOrder(Authentication auth, @RequestBody Map<String, Long> body) throws RazorpayException {
        return paymentService.createRazorpayOrder(auth.getName(), body.get("bookingId"));
    }

    @PostMapping("/payments/razorpay/verify")
    public Map<String, Object> verifyRazorpay(Authentication auth, @Valid @RequestBody RazorpayVerifyRequest req) {
        return paymentService.verifyRazorpayPayment(auth.getName(), req);
    }
}
