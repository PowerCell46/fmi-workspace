package bg.safesteps.server.controllers;

import bg.safesteps.server.DTOs.request.LoginRequestDTO;
import bg.safesteps.server.DTOs.request.RegisterRequestDTO;
import bg.safesteps.server.DTOs.response.AuthResponseDTO;
import bg.safesteps.server.models.UserAccount;
import bg.safesteps.server.services.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public AuthResponseDTO login(@Valid @RequestBody LoginRequestDTO request) {
        return toResponse(authService.login(request.getUsername(), request.getPassword()));
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponseDTO register(@Valid @RequestBody RegisterRequestDTO request) {
        return toResponse(authService.register(request.getUsername(), request.getPassword()));
    }

    private AuthResponseDTO toResponse(UserAccount account) {
        return new AuthResponseDTO(account.getUsername());
    }
}
