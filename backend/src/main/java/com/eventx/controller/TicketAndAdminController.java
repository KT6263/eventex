package com.eventx.controller;

import com.eventx.dto.DtoModels.*;
import com.eventx.entity.*;
import com.eventx.exception.ApiException;
import com.eventx.repository.*;
import com.eventx.service.QrAndPdfService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TicketAndAdminController {
    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final CategoryRepository categoryRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final QrAndPdfService qrAndPdfService;

    @GetMapping("/tickets/my")
    public List<Ticket> myTickets(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        return ticketRepository.findByBookingUserIdOrderByIssuedAtDesc(user.getId());
    }

    @GetMapping("/tickets/{id}")
    public Ticket getTicket(Authentication auth, @PathVariable Long id) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Ticket not found"));
        if (!ticket.getBooking().getUser().getEmail().equals(auth.getName())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        return ticket;
    }

    @GetMapping("/tickets/{id}/download")
    public ResponseEntity<byte[]> downloadTicketPdf(Authentication auth, @PathVariable Long id) {
        Ticket ticket = getTicket(auth, id);
        byte[] pdf = qrAndPdfService.generateTicketPdf(ticket);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + ticket.getTicketReference() + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @PostMapping("/tickets/validate")
    public Map<String, Object> validateTicket(@RequestBody Map<String, String> body) {
        String ref = body.get("ticketReference");
        Ticket ticket = ticketRepository.findByTicketReference(ref)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invalid ticket reference"));
        if (ticket.getTicketStatus() != Ticket.TicketStatus.VALID) {
            return Map.of("valid", false, "status", ticket.getTicketStatus(), "message", "Ticket already used or cancelled");
        }
        ticket.setTicketStatus(Ticket.TicketStatus.USED);
        ticketRepository.save(ticket);
        return Map.of(
                "valid", true,
                "ticketReference", ticket.getTicketReference(),
                "event", ticket.getBooking().getEvent().getTitle(),
                "attendee", ticket.getBooking().getUser().getName(),
                "tier", ticket.getTicketType().getTicketName()
        );
    }

    @PostMapping("/admin/events")
    public ResponseEntity<Event> createEvent(@Valid @RequestBody EventRequest req) {
        Category cat = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));
        Event event = Event.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .bannerUrl(req.getBannerUrl())
                .category(cat)
                .venue(req.getVenue())
                .city(req.getCity())
                .eventDate(req.getEventDate())
                .eventTime(req.getEventTime())
                .organizer(req.getOrganizer())
                .isFeatured(req.getIsFeatured())
                .isTrending(req.getIsTrending())
                .status(Event.Status.UPCOMING)
                .createdAt(LocalDateTime.now())
                .build();
        if (req.getTicketTypes() != null) {
            List<TicketType> tiers = req.getTicketTypes().stream().map(t -> TicketType.builder()
                    .event(event)
                    .ticketName(t.getTicketName())
                    .price(t.getPrice())
                    .totalQuantity(t.getTotalQuantity())
                    .availableQuantity(t.getTotalQuantity())
                    .build()).toList();
            event.setTicketTypes(tiers);
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(eventRepository.save(event));
    }

    @PutMapping("/admin/events/{id}")
    public Event updateEvent(@PathVariable Long id, @Valid @RequestBody EventRequest req) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
        Category cat = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));
        event.setTitle(req.getTitle());
        event.setDescription(req.getDescription());
        event.setBannerUrl(req.getBannerUrl());
        event.setCategory(cat);
        event.setVenue(req.getVenue());
        event.setCity(req.getCity());
        event.setEventDate(req.getEventDate());
        event.setEventTime(req.getEventTime());
        event.setOrganizer(req.getOrganizer());
        event.setIsFeatured(req.getIsFeatured());
        event.setIsTrending(req.getIsTrending());
        return eventRepository.save(event);
    }

    @DeleteMapping("/admin/events/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        eventRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/admin/bookings")
    public List<Booking> allBookings() {
        return bookingRepository.findAll();
    }

    @GetMapping("/admin/users")
    public List<User> allUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/admin/analytics")
    public Map<String, Object> analytics() {
        BigDecimal revenue = paymentRepository.findAll().stream()
                .filter(p -> p.getPaymentStatus() == Payment.PaymentStatus.SUCCESS)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return Map.of(
                "totalUsers", userRepository.count(),
                "totalEvents", eventRepository.count(),
                "totalBookings", bookingRepository.count(),
                "totalTicketsIssued", ticketRepository.count(),
                "totalRevenue", revenue
        );
    }
}
