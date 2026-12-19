package bg.safesteps.server.DTOs.response;

import java.util.Map;
import lombok.Value;

@Value
public class ErrorResponseDTO {

    private final String message;

    private final Map<String, String> fieldErrors;
}
