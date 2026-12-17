package com.eventx.service;

import com.eventx.dto.DtoModels.*;
import com.eventx.entity.*;
import com.eventx.exception.ApiException;
import com.eventx.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class BookingService {
    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;
    private final QrAndPdfService qrAndPdfService;

    @Transactional
    public Booking createPendingBooking(String userEmail, BookingRequest req) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        Event event = eventRepository.findById(req.getEventId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));

        BigDecimal subtotal = BigDecimal.ZERO;
        List<BookingTicket> lineItems = new ArrayList<>();

        Booking booking = Booking.builder()
                .bookingReference("EVX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .user(user)
                .event(event)
                .bookingStatus(Booking.BookingStatus.PENDING)
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .createdAt(LocalDateTime.now())
                .build();

        for (TicketSelection item : req.getItems()) {
            TicketType tt = ticketTypeRepository.findByIdWithLock(item.getTicketTypeId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Ticket tier not found"));
            if (!tt.getEvent().getId().equals(event.getId())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Ticket tier does not belong to this event");
            }
            if (tt.getAvailableQuantity() < item.getQuantity()) {
                throw new ApiException(HttpStatus.CONFLICT, "Insufficient inventory for " + tt.getTicketName());
            }
            tt.setAvailableQuantity(tt.getAvailableQuantity() - item.getQuantity());
            ticketTypeRepository.save(tt);

            BigDecimal lineTotal = tt.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            subtotal = subtotal.add(lineTotal);

            lineItems.add(BookingTicket.builder()
                    .booking(booking)
                    .ticketType(tt)
                    .quantity(item.getQuantity())
                    .unitPrice(tt.getPrice())
                    .build());
        }

        BigDecimal discount = BigDecimal.ZERO;
        if ("EVENTX10".equalsIgnoreCase(req.getCouponCode())) {
            discount = subtotal.multiply(BigDecimal.valueOf(0.10));
        }

        booking.setDiscountAmount(discount);
        booking.setTotalAmount(subtotal.subtract(discount).max(BigDecimal.ZERO));
        booking.setBookingTickets(lineItems);
        return bookingRepository.save(booking);
    }

    @Transactional
    public void confirmBookingAndGenerateTickets(Booking booking) {
        if (booking.getBookingStatus() == Booking.BookingStatus.CONFIRMED) return;
        booking.setBookingStatus(Booking.BookingStatus.CONFIRMED);
        booking.setExpiresAt(null);
        bookingRepository.save(booking);

        for (BookingTicket bt : booking.getBookingTickets()) {
            for (int i = 0; i < bt.getQuantity(); i++) {
                String ticketRef = "TKT-" + UUID.randomUUID().toString().replace("-", "").substring(0, 14).toUpperCase();
                Ticket ticket = Ticket.builder()
                        .booking(booking)
                        .ticketType(bt.getTicketType())
                        .ticketReference(ticketRef)
                        .qrCode(qrAndPdfService.generateQrBase64(ticketRef))
                        .ticketStatus(Ticket.TicketStatus.VALID)
                        .issuedAt(LocalDateTime.now())
                        .build();
                ticketRepository.save(ticket);
            }
        }
    }

    @Transactional
    public Booking cancelBooking(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
        if (!booking.getUser().getEmail().equals(userEmail)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Unauthorized access to booking");
        }
        if (booking.getBookingStatus() == Booking.BookingStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Booking already cancelled");
        }
        restoreInventory(booking);
        booking.setBookingStatus(Booking.BookingStatus.CANCELLED);
        ticketRepository.findByBookingId(bookingId).forEach(t -> {
            t.setTicketStatus(Ticket.TicketStatus.CANCELLED);
            ticketRepository.save(t);
        });
        return bookingRepository.save(booking);
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void releaseExpiredReservations() {
        List<Booking> expired = bookingRepository.findByBookingStatusAndExpiresAtBefore(
                Booking.BookingStatus.PENDING, LocalDateTime.now());
        for (Booking b : expired) {
            restoreInventory(b);
            b.setBookingStatus(Booking.BookingStatus.EXPIRED);
            bookingRepository.save(b);
        }
    }

    private void restoreInventory(Booking booking) {
        for (BookingTicket bt : booking.getBookingTickets()) {
            TicketType tt = ticketTypeRepository.findByIdWithLock(bt.getTicketType().getId()).orElse(null);
            if (tt != null) {
                tt.setAvailableQuantity(tt.getAvailableQuantity() + bt.getQuantity());
                ticketTypeRepository.save(tt);
            }
        }
    }
}
