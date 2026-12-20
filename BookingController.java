package com.kfortune.booking.controller;

import com.kfortune.booking.dto.BookingRequest;
import com.kfortune.booking.dto.StatusRequest;
import com.kfortune.booking.model.Booking;
import com.kfortune.booking.service.BookingService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api")
public class BookingController {
    private final BookingService service;
    @Value("${app.admin.api-key}")
    private String adminKey;

    public BookingController(BookingService service) { this.service = service; }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP", "application", "Hotel K FORTUNE Booking API"); }

    @PostMapping("/bookings/room")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> room(@Valid @RequestBody BookingRequest request) { return created(service.create("ROOM", request)); }

    @PostMapping("/bookings/restaurant")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> restaurant(@Valid @RequestBody BookingRequest request) { return created(service.create("RESTAURANT", request)); }

    @PostMapping("/bookings/pdr")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> pdr(@Valid @RequestBody BookingRequest request) { return created(service.create("PDR", request)); }

    @PostMapping("/bookings/banquet")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> banquet(@Valid @RequestBody BookingRequest request) { return created(service.create("BANQUET", request)); }

    @GetMapping("/admin/bookings")
    public List<Booking> adminBookings(@RequestHeader(value = "X-Admin-Key", required = false) String key,
                                       @RequestParam(required = false) String type,
                                       @RequestParam(required = false) String status) {
        checkAdmin(key);
        if (type != null && !type.isBlank()) return service.byType(type.toUpperCase());
        if (status != null && !status.isBlank()) return service.byStatus(status.toUpperCase());
        return service.all();
    }

    @PatchMapping("/admin/bookings/{id}/status")
    public Booking changeStatus(@RequestHeader(value = "X-Admin-Key", required = false) String key,
                                @PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        checkAdmin(key);
        return service.updateStatus(id, request.status());
    }

    private void checkAdmin(String key) {
        if (key == null || !adminKey.equals(key))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or missing admin key.");
    }

    private Map<String, Object> created(Booking b) {
        return Map.of("message", "Enquiry received. The hotel team will contact you to confirm.",
                "bookingReference", b.getBookingReference(), "status", b.getStatus(), "bookingType", b.getBookingType());
    }
}
