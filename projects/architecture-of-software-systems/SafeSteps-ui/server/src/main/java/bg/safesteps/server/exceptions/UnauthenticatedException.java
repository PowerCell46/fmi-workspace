package bg.safesteps.server.exceptions;

public class UnauthenticatedException extends RuntimeException {

    public UnauthenticatedException() {
        super("You are not signed in.");
    }
}
