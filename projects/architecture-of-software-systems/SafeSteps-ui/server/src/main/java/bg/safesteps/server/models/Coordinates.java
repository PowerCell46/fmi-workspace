package bg.safesteps.server.models;

import java.math.BigDecimal;
import lombok.Value;

@Value
public class Coordinates {

    private final BigDecimal latitude;

    private final BigDecimal longitude;
}
