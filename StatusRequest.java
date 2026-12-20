package com.kfortune.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record StatusRequest(
    @NotBlank @Pattern(regexp = "CONFIRMED|REJECTED|CANCELLED|PENDING") String status
) {}
