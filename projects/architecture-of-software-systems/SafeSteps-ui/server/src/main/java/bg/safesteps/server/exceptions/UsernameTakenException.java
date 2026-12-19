package bg.safesteps.server.exceptions;

public class UsernameTakenException extends RuntimeException {

    public UsernameTakenException() {
        super("That username is taken.");
    }
}
