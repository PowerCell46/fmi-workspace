package bg.safesteps.server.controllers;

import bg.safesteps.server.DTOs.request.LoginRequestDTO;
import bg.safesteps.server.DTOs.request.RegisterRequestDTO;
import bg.safesteps.server.DTOs.response.AuthResponseDTO;
import bg.safesteps.server.models.UserAccount;
import bg.safesteps.server.services.AuthService;
import bg.safesteps.server.services.SessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/auth")
public class AuthController {

    public static final String SESSION_COOKIE_NAME = "SAFESTEPS_SESSION";

    private final AuthService authService;

    private final SessionService sessionService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(@Valid @RequestBody LoginRequestDTO request) {
        UserAccount account = authService.login(request.getUsername(), request.getPassword());

        return startSession(HttpStatus.OK, account);
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDTO> register(@Valid @RequestBody RegisterRequestDTO request) {
        UserAccount account = authService.register(request.getUsername(), request.getPassword());

        return startSession(HttpStatus.CREATED, account);
    }

    @GetMapping("/me")
    public AuthResponseDTO me(@CookieValue(name = SESSION_COOKIE_NAME, required = false) String sessionToken) {
        return new AuthResponseDTO(sessionService.requireUsername(sessionToken));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@CookieValue(name = SESSION_COOKIE_NAME, required = false) String sessionToken) {
        sessionService.end(sessionToken);

        return ResponseEntity
                .noContent()
                .header(HttpHeaders.SET_COOKIE, buildCookie("", 0).toString())
                .build();
    }

    private ResponseEntity<AuthResponseDTO> startSession(HttpStatus status, UserAccount account) {
        String sessionToken = sessionService.start(account.getUsername());

        return ResponseEntity
                .status(status)
                .header(HttpHeaders.SET_COOKIE, buildCookie(sessionToken, -1).toString())
                .body(new AuthResponseDTO(account.getUsername()));
    }

    // Not marked Secure because the mock runs over plain HTTP; production must set it.
    private ResponseCookie buildCookie(String value, long maxAgeSeconds) {
        return ResponseCookie.from(SESSION_COOKIE_NAME, value)
                .path("/")
                .httpOnly(true)
                .sameSite("Lax")
                .maxAge(maxAgeSeconds)
                .build();
    }
}
