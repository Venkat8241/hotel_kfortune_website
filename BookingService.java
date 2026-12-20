
package com.kfortune.booking.service;

import com.kfortune.booking.dto.BookingRequest;
import com.kfortune.booking.model.Booking;
import com.kfortune.booking.repository.BookingRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository repository;

    public BookingService(BookingRepository repository) {
        this.repository = repository;
    }

    public Booking create(String type, BookingRequest request) {

        validateTypeFields(type, request);

        Booking booking = new Booking();

        booking.setBookingReference(
                "KFT-" + UUID.randomUUID()
                        .toString().substring(0, 8).toUpperCase());

        booking.setBookingType(type);
        booking.setName(request.name().trim());
        booking.setPhone(request.phone().trim());
        booking.setDate(request.date());
        booking.setTime(request.time());
        booking.setCheckOutDate(request.checkOutDate());
        booking.setRoom(request.room());
        booking.setOccupancy(request.occupancy());
        booking.setHall(request.hall());
        booking.setGuests(request.guests());
        booking.setNotes(request.notes());
        booking.setStatus("PENDING");

        // Save booking enquiry in MySQL
        Booking savedBooking = repository.save(booking);

        return savedBooking;
    }

    private void validateTypeFields(
            String type,
            BookingRequest request) {

        if ("ROOM".equals(type)) {

            if (request.room() == null ||
                    !List.of(
                            "Standard Room",
                            "Superior Room",
                            "Suite").contains(request.room())) {

                throw new IllegalArgumentException(
                        "Select a valid room type.");
            }

            if (request.occupancy() == null ||
                    !List.of("Single", "Double")
                            .contains(request.occupancy())) {

                throw new IllegalArgumentException(
                        "Select Single or Double occupancy.");
            }

            if (request.checkOutDate() != null &&
                    !request.checkOutDate().isAfter(request.date())) {

                throw new IllegalArgumentException(
                        "Check-out date must be after check-in date.");
            }
        }

        if ("BANQUET".equals(type)) {

            if (!List.of(
                    "Divi Banquet Hall",
                    "Urvi Banquet Hall").contains(request.hall())) {

                throw new IllegalArgumentException(
                        "Select Divi or Urvi Banquet Hall.");
            }

            int limit = request.hall().startsWith("Divi")
                    ? 350
                    : 150;

            if (request.guests() > limit) {
                throw new IllegalArgumentException(
                        "Guest count exceeds the selected hall capacity.");
            }
        }

        if (("RESTAURANT".equals(type) ||
                "PDR".equals(type)) &&
                request.guests() > 30) {

            throw new IllegalArgumentException(
                    "Guest count cannot exceed 30.");
        }
    }

    public List<Booking> all() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    public List<Booking> byType(String type) {
        return repository.findByBookingTypeOrderByCreatedAtDesc(type);
    }

    public List<Booking> byStatus(String status) {
        return repository.findByStatusOrderByCreatedAtDesc(status);
    }

    public Booking updateStatus(Long id, String status) {

        Booking booking = repository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Booking not found."));

        booking.setStatus(status);

        return repository.save(booking);
    }
}
