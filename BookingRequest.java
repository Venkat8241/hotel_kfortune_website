package com.kfortune.booking.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalTime;

public record BookingRequest(
    @NotBlank @Size(max = 120) String name,
    @NotBlank @Pattern(regexp = "^[+0-9()\\- ]{7,20}$", message = "Enter a valid phone number") String phone,
    @NotNull @FutureOrPresent LocalDate date,
    LocalTime time,
    LocalDate checkOutDate,
    String room,
    String occupancy,
    String hall,
    @NotNull @Min(1) @Max(350) Integer guests,
    @Size(max = 3000) String notes
) {}
