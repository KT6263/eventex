package com.eventx.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public class DtoModels {

    @Data
    public static class RegisterRequest {
        @NotBlank private String name;
        @Email @NotBlank private String email;
        @NotBlank private String mobile;
        @Size(min = 6) @NotBlank private String password;
    }

    @Data
    public static class LoginRequest {
        @Email @NotBlank private String email;
        @NotBlank private String password;
    }

    @Data @AllArgsConstructor
    public static class AuthResponse {
        private String token;
        private Long id;
        private String name;
        private String email;
        private String mobile;
        private String role;
    }

    @Data
    public static class TicketSelection {
        @NotNull private Long ticketTypeId;
        @Min(1) private Integer quantity;
    }

    @Data
    public static class BookingRequest {
        @NotNull private Long eventId;
        @NotEmpty private List<TicketSelection> items;
        private String couponCode;
    }

    @Data
    public static class DemoPaymentRequest {
        @NotNull private Long bookingId;
        private boolean simulateSuccess = true;
    }

    @Data
    public static class RazorpayVerifyRequest {
        @NotNull private Long bookingId;
        @NotBlank private String razorpayOrderId;
        @NotBlank private String razorpayPaymentId;
        @NotBlank private String razorpaySignature;
    }

    @Data
    public static class EventRequest {
        @NotBlank private String title;
        @NotBlank private String description;
        private String bannerUrl;
        @NotNull private Long categoryId;
        @NotBlank private String venue;
        @NotBlank private String city;
        @NotNull private LocalDate eventDate;
        @NotNull private LocalTime eventTime;
        @NotBlank private String organizer;
        private Boolean isFeatured = false;
        private Boolean isTrending = false;
        private List<TicketTierRequest> ticketTypes;
    }

    @Data
    public static class TicketTierRequest {
        @NotBlank private String ticketName;
        @NotNull @DecimalMin("0.0") private BigDecimal price;
        @NotNull @Min(1) private Integer totalQuantity;
    }
}
