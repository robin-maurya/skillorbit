package com.devtrack.dto;

public record ProfileResponse(
    Long id,
    String fullName,
    String email,
    String company,
    String jobTitle,
    String bio,
    String location,
    String website,
    String profileImageUrl
) {}
