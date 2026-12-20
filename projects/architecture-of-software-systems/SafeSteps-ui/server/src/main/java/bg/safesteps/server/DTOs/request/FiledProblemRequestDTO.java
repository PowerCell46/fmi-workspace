package bg.safesteps.server.DTOs.request;

import bg.safesteps.server.models.enums.FiledProblemType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
public class FiledProblemRequestDTO {

    private MultipartFile image;

    @NotNull(message = "is required")
    private Instant occurredAt;

    @NotNull(message = "is required")
    private FiledProblemType problemType;

    @NotNull(message = "is required")
    @DecimalMin(value = "-90", message = "must be between -90 and 90")
    @DecimalMax(value = "90", message = "must be between -90 and 90")
    private BigDecimal latitude;

    @NotNull(message = "is required")
    @DecimalMin(value = "-180", message = "must be between -180 and 180")
    @DecimalMax(value = "180", message = "must be between -180 and 180")
    private BigDecimal longitude;
}
