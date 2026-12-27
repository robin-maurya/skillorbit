package com.devtrack.controller;

import java.security.Principal;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import com.devtrack.dto.ProfileImageResponse;
import com.devtrack.dto.ProfileResponse;
import com.devtrack.dto.ProfileUpdateRequest;
import com.devtrack.service.ProfileService;
import java.io.IOException;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public ProfileResponse getProfile(Principal principal) {
        return profileService.getProfile(principal.getName());
    }

    @PutMapping
    public ProfileResponse updateProfile(Principal principal, @Valid @RequestBody ProfileUpdateRequest request) {
        return profileService.updateProfile(principal.getName(), request);
    }

    @PutMapping(path = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProfileResponse uploadProfileImage(Principal principal, @RequestParam("file") MultipartFile file) throws IOException {
        return profileService.uploadProfileImage(principal.getName(), file);
    }

    @GetMapping("/image")
    public ResponseEntity<byte[]> getProfileImage(Principal principal) {
        ProfileImageResponse image = profileService.getProfileImage(principal.getName());
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(image.contentType()))
            .cacheControl(CacheControl.noStore())
            .header("X-Content-Type-Options", "nosniff")
            .body(image.data());
    }

    @DeleteMapping("/image")
    public ProfileResponse removeProfileImage(Principal principal) {
        return profileService.removeProfileImage(principal.getName());
    }
}
