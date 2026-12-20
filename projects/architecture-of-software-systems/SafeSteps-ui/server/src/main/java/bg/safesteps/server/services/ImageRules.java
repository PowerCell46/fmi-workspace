package bg.safesteps.server.services;

import java.util.Set;

public final class ImageRules {

    public static final String JPEG_CONTENT_TYPE = "image/jpeg";

    public static final String PNG_CONTENT_TYPE = "image/png";

    public static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(JPEG_CONTENT_TYPE, PNG_CONTENT_TYPE);

    private ImageRules() {
    }
}
