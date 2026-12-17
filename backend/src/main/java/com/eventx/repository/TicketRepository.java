package com.eventx.repository;

import com.eventx.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByBookingUserIdOrderByIssuedAtDesc(Long userId);
    List<Ticket> findByBookingId(Long bookingId);
    Optional<Ticket> findByTicketReference(String ticketReference);
}
