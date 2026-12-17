package com.eventx.repository;

import com.eventx.entity.Event;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;

public interface EventRepository extends JpaRepository<Event, Long> {
    @Query("SELECT e FROM Event e WHERE " +
           "(:keyword IS NULL OR LOWER(e.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(e.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:categoryId IS NULL OR e.category.id = :categoryId) AND " +
           "(:city IS NULL OR LOWER(e.city) = LOWER(:city)) AND " +
           "(:eventDate IS NULL OR e.eventDate = :eventDate)")
    Page<Event> searchEvents(@Param("keyword") String keyword,
                             @Param("categoryId") Long categoryId,
                             @Param("city") String city,
                             @Param("eventDate") LocalDate eventDate,
                             Pageable pageable);
}
