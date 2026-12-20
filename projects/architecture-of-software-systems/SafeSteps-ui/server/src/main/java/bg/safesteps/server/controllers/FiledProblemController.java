package bg.safesteps.server.controllers;

import bg.safesteps.server.DTOs.request.FiledProblemRequestDTO;
import bg.safesteps.server.DTOs.response.FiledProblemResponseDTO;
import bg.safesteps.server.models.FiledProblem;
import bg.safesteps.server.services.FiledProblemService;
import bg.safesteps.server.services.SessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/filed-problems")
public class FiledProblemController {

    private final SessionService sessionService;

    private final FiledProblemService filedProblemService;

    @ResponseStatus(HttpStatus.CREATED)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public FiledProblemResponseDTO file(
            @CookieValue(name = AuthController.SESSION_COOKIE_NAME, required = false) String sessionToken,
            @Valid @ModelAttribute FiledProblemRequestDTO request
    ) {
        String username = sessionService.requireUsername(sessionToken);

        return toResponse(filedProblemService.file(username, request));
    }

    private FiledProblemResponseDTO toResponse(FiledProblem filedProblem) {
        return new FiledProblemResponseDTO(
                filedProblem.getId(),
                filedProblem.getOccurredAt(),
                filedProblem.getProblemType()
        );
    }
}
