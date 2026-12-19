package bg.safesteps.server.DTOs.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequestDTO {

    @NotNull(message = "is required")
    @Size(min = 8, max = 128, message = "must be 8–128 characters")
    private String password;

    @NotNull(message = "is required")
    @Size(min = 3, max = 30, message = "must be 3–30 characters")
    @Pattern(regexp = "^[A-Za-z0-9._-]*$", message = "may only contain letters, numbers, dot, dash or underscore")
    private String username;
}
