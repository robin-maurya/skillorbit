package com.devtrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(
    @NotBlank @Size(max = 150) String fullName,
    @Size(max = 150) String company,
    @Size(max = 150) String jobTitle,
    @Size(max = 2000) String bio,
    @Size(max = 150) String location,
    @Size(max = 255) String website,
    @Size(max = 500) String profileImageUrl
) {}
