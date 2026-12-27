package com.devtrack.service;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;
import com.devtrack.entity.User;
import com.devtrack.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class ProfileServiceTest {
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ProfileService profileService;

    @Test
    void storesUploadedImageInTheUserRecord() throws Exception {
        User user = user();
        when(userRepository.findByEmail("person@example.com")).thenReturn(Optional.of(user));
        byte[] png = new byte[] {
            (byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01
        };

        var response = profileService.uploadProfileImage(
            "person@example.com",
            new MockMultipartFile("file", "avatar.png", "image/png", png)
        );

        assertEquals("/api/profile/image", response.profileImageUrl());
        assertEquals("image/png", user.getProfileImageContentType());
        assertArrayEquals(png, user.getProfileImageData());
        assertNull(user.getProfileImageUrl());
    }

    @Test
    void rejectsFilesThatAreNotSupportedImageFormats() {
        User user = user();
        when(userRepository.findByEmail("person@example.com")).thenReturn(Optional.of(user));

        ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> profileService.uploadProfileImage(
                "person@example.com",
                new MockMultipartFile("file", "avatar.svg", "image/svg+xml", "<svg/>".getBytes())
            )
        );

        assertEquals(HttpStatus.UNSUPPORTED_MEDIA_TYPE, error.getStatusCode());
        assertNull(user.getProfileImageData());
    }

    @Test
    void removingImageClearsDatabaseDataAndResetsToInitialAvatar() {
        User user = user();
        user.setProfileImageUrl("https://example.com/avatar.jpg");
        user.setProfileImageData(new byte[] { 1, 2, 3 });
        user.setProfileImageContentType("image/jpeg");
        when(userRepository.findByEmail("person@example.com")).thenReturn(Optional.of(user));

        var response = profileService.removeProfileImage("person@example.com");

        assertNull(user.getProfileImageUrl());
        assertNull(user.getProfileImageData());
        assertNull(user.getProfileImageContentType());
        assertNull(response.profileImageUrl());
    }

    private User user() {
        User user = new User();
        user.setEmail("person@example.com");
        user.setAccountDeleted(false);
        return user;
    }
}
