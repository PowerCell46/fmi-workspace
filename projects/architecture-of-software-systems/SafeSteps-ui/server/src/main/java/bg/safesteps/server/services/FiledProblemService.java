package bg.safesteps.server.services;

import bg.safesteps.server.DTOs.request.FiledProblemRequestDTO;
import bg.safesteps.server.exceptions.InvalidFiledProblemFieldException;
import bg.safesteps.server.models.Coordinates;
import bg.safesteps.server.models.FiledProblem;
import bg.safesteps.server.models.enums.OutboxStatus;
import bg.safesteps.server.repositories.InMemoryFiledProblemRepository;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class FiledProblemService {

    private static final Duration MAX_OCCURRED_AT_AGE = Duration.ofDays(7);

    private static final long MAX_IMAGE_SIZE_BYTES = 10L * 1024 * 1024;

    private final Clock clock;

    private final ImageStorage imageStorage;

    private final InMemoryFiledProblemRepository filedProblemRepository;

    public FiledProblem file(String username, FiledProblemRequestDTO request) {
        validateImage(request.getImage());
        validateOccurredAt(request.getOccurredAt());

        FiledProblem filedProblem = FiledProblem.builder()
                .id(UUID.randomUUID())
                .username(username)
                .imageUrl(imageStorage.store(request.getImage()))
                .occurredAt(request.getOccurredAt())
                .coordinates(new Coordinates(request.getLatitude(), request.getLongitude()))
                .status(OutboxStatus.PENDING)
                .problemType(request.getProblemType())
                .build();

        return filedProblemRepository.save(filedProblem);
    }

    private void validateImage(MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw new InvalidFiledProblemFieldException("image", "Add a photo of the problem.");
        }

        if (!ImageRules.ALLOWED_CONTENT_TYPES.contains(image.getContentType())) {
            throw new InvalidFiledProblemFieldException("image", "The photo must be a JPEG or PNG.");
        }

        if (image.getSize() > MAX_IMAGE_SIZE_BYTES) {
            throw new InvalidFiledProblemFieldException("image", "The photo must be at most 10 MB.");
        }
    }

    private void validateOccurredAt(Instant occurredAt) {
        Instant now = clock.instant();

        if (occurredAt != null && occurredAt.isAfter(now)) {
            throw new InvalidFiledProblemFieldException("occurredAt", "The time cannot be in the future.");
        }

        if (occurredAt != null && occurredAt.isBefore(now.minus(MAX_OCCURRED_AT_AGE))) {
            throw new InvalidFiledProblemFieldException("occurredAt", "The time can be at most 7 days ago.");
        }
    }
}
