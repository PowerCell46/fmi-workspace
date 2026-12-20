package bg.safesteps.server.models;

import bg.safesteps.server.models.enums.FiledProblemType;
import bg.safesteps.server.models.enums.OutboxStatus;
import java.time.Instant;
import java.util.UUID;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class FiledProblem {

    private final UUID id;

    private final String username;

    private final String imageUrl;

    private final Instant occurredAt;

    private final Coordinates coordinates;

    private final OutboxStatus status;

    private final FiledProblemType problemType;
}
