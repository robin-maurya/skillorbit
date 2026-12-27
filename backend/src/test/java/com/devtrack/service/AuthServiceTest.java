package com.devtrack.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import com.devtrack.dto.AuthRequest;
import com.devtrack.dto.RegisterRequest;
import com.devtrack.entity.User;
import com.devtrack.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    @Test
    void rejectsLoginWhenEmailIsNotRegistered() {
        when(userRepository.findByEmail("missing@example.com")).thenReturn(Optional.empty());

        ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> authService.login(new AuthRequest("missing@example.com", "password123"))
        );

        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
        verify(passwordEncoder, never()).matches(any(), any());
    }

    @Test
    void rejectsLoginWhenPasswordDoesNotMatch() {
        User user = user("person@example.com", "$2a$encoded");
        when(userRepository.findByEmail("person@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "$2a$encoded")).thenReturn(false);

        ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> authService.login(new AuthRequest("person@example.com", "wrong-password"))
        );

        assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
    }

    @Test
    void logsInAnExistingUserWithTheCorrectPassword() {
        User user = user("person@example.com", "$2a$encoded");
        when(userRepository.findByEmail("person@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("correct-password", "$2a$encoded")).thenReturn(true);

        User loggedIn = authService.login(new AuthRequest("person@example.com", "correct-password"));

        assertSame(user, loggedIn);
    }

    @Test
    void registersWithNormalizedEmailAndEncodedPassword() {
        when(userRepository.existsByEmail("person@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("$2a$encoded");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User saved = authService.register(new RegisterRequest("Person Name", " Person@Example.com ", "password123"));

        assertEquals("person@example.com", saved.getEmail());
        assertEquals("$2a$encoded", saved.getPasswordHash());
        assertEquals("Person Name", saved.getFullName());
    }

    @Test
    void rejectsRegisteringAnExistingEmail() {
        when(userRepository.existsByEmail("person@example.com")).thenReturn(true);

        ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> authService.register(new RegisterRequest("Person Name", "person@example.com", "password123"))
        );

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(userRepository, never()).save(any(User.class));
    }

    private User user(String email, String passwordHash) {
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordHash);
        user.setAccountDeleted(false);
        return user;
    }
}
