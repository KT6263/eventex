package com.eventx.controller;

import com.eventx.entity.*;
import com.eventx.exception.ApiException;
import com.eventx.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class EventController {
    private final EventRepository eventRepository;
    private final CategoryRepository categoryRepository;

    @GetMapping("/categories")
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @GetMapping("/events")
    public Page<Event> getEvents(@RequestParam(defaultValue = "0") int page,
                                 @RequestParam(defaultValue = "9") int size,
                                 @RequestParam(defaultValue = "eventDate") String sortBy,
                                 @RequestParam(defaultValue = "asc") String dir) {
        Sort sort = dir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        return eventRepository.findAll(PageRequest.of(page, size, sort));
    }

    @GetMapping("/events/{id}")
    public Event getEventById(@PathVariable Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
    }

    @GetMapping("/events/search")
    public Page<Event> searchEvents(@RequestParam(required = false) String keyword,
                                    @RequestParam(required = false) Long categoryId,
                                    @RequestParam(required = false) String city,
                                    @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                                    @RequestParam(defaultValue = "0") int page,
                                    @RequestParam(defaultValue = "9") int size) {
        return eventRepository.searchEvents(
                (keyword != null && !keyword.isBlank()) ? keyword : null,
                categoryId,
                (city != null && !city.isBlank()) ? city : null,
                date,
                PageRequest.of(page, size, Sort.by("eventDate").ascending())
        );
    }
}
