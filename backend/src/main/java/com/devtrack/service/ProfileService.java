package com.devtrack.service;

import java.io.IOException;
import java.util.Arrays;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import com.devtrack.dto.ProfileImageResponse;
import com.devtrack.dto.ProfileResponse;
import com.devtrack.dto.ProfileUpdateRequest;
import com.devtrack.entity.User;
import com.devtrack.repository.UserRepository;

@Service
public class ProfileService {
    private static final int MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;
    private final UserRepository userRepository;

    public ProfileService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(String email) {
        return toResponse(findUser(email));
    }

    @Transactional
    public ProfileResponse updateProfile(String email, ProfileUpdateRequest request) {
        User user = findUser(email);
        user.setFullName(request.fullName().trim());
        user.setCompany(clean(request.company()));
        user.setJobTitle(clean(request.jobTitle()));
        user.setBio(clean(request.bio()));
        user.setLocation(clean(request.location()));
        user.setWebsite(clean(request.website()));
        String imageUrl = clean(request.profileImageUrl());
        if (imageUrl == null) {
            clearProfileImage(user);
        } else if (!"/api/profile/image".equals(imageUrl)) {
            user.setProfileImageUrl(imageUrl);
            user.setProfileImageData(null);
            user.setProfileImageContentType(null);
        }
        return toResponse(user);
    }

    @Transactional
    public ProfileResponse uploadProfileImage(String email, MultipartFile file) throws IOException {
        User user = findUser(email);
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an image to upload.");
        }
        if (file.getSize() > MAX_PROFILE_IMAGE_BYTES) {
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "Profile images must be 5 MB or smaller.");
        }

        byte[] imageData;
        try (var inputStream = file.getInputStream()) {
            imageData = inputStream.readAllBytes();
        }
        if (imageData.length > MAX_PROFILE_IMAGE_BYTES) {
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "Profile images must be 5 MB or smaller.");
        }
        String contentType = imageContentType(imageData);
        if (contentType == null) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Upload a JPEG, PNG, GIF, or WebP image.");
        }

        user.setProfileImageUrl(null);
        user.setProfileImageData(imageData);
        user.setProfileImageContentType(contentType);
        return toResponse(user);
    }

    @Transactional
    public ProfileResponse removeProfileImage(String email) {
        User user = findUser(email);
        clearProfileImage(user);
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public ProfileImageResponse getProfileImage(String email) {
        User user = findUser(email);
        if (user.getProfileImageData() == null || user.getProfileImageContentType() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No profile image is set.");
        }
        return new ProfileImageResponse(user.getProfileImageData(), user.getProfileImageContentType());
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
            .filter(user -> !Boolean.TRUE.equals(user.getAccountDeleted()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Your session is no longer valid. Please log in again."));
    }

    private String clean(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }

    private void clearProfileImage(User user) {
        user.setProfileImageUrl(null);
        user.setProfileImageData(null);
        user.setProfileImageContentType(null);
    }

    private String imageContentType(byte[] data) {
        if (data.length >= 8 && Arrays.equals(Arrays.copyOf(data, 8), new byte[] {
            (byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
        })) return "image/png";
        if (data.length >= 3 && (data[0] & 0xff) == 0xff && (data[1] & 0xff) == 0xd8 && (data[2] & 0xff) == 0xff) {
            return "image/jpeg";
        }
        if (data.length >= 6
            && data[0] == 'G' && data[1] == 'I' && data[2] == 'F'
            && data[3] == '8' && (data[4] == '7' || data[4] == '9') && data[5] == 'a') {
            return "image/gif";
        }
        if (data.length >= 12
            && data[0] == 'R' && data[1] == 'I' && data[2] == 'F' && data[3] == 'F'
            && data[8] == 'W' && data[9] == 'E' && data[10] == 'B' && data[11] == 'P') {
            return "image/webp";
        }
        return null;
    }

    private ProfileResponse toResponse(User user) {
        return new ProfileResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getCompany(),
            user.getJobTitle(),
            user.getBio(),
            user.getLocation(),
            user.getWebsite(),
            user.getProfileImageData() == null ? user.getProfileImageUrl() : "/api/profile/image"
        );
    }
}
