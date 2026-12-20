package bg.safesteps.server.DTOs.response;

import bg.safesteps.server.models.enums.FiledProblemType;
import java.time.Instant;
import java.util.UUID;
import lombok.Value;

@Value
public class FiledProblemResponseDTO {

    private final UUID id;

    private final Instant occurredAt;

    private final FiledProblemType problemType;
}
