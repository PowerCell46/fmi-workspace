package bg.safesteps.server.exceptions;

public class ImageStorageException extends RuntimeException {

    public ImageStorageException(Throwable cause) {
        super("The image could not be stored.", cause);
    }
}
