package bg.safesteps.server.DTOs.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequestDTO {

    @NotBlank(message = "is required")
    private String password;

    @NotBlank(message = "is required")
    private String username;
}
