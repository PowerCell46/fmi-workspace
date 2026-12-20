package bg.safesteps.server.exceptions;

import lombok.Getter;

@Getter
public class InvalidFiledProblemFieldException extends RuntimeException {

    private final String field;

    public InvalidFiledProblemFieldException(String field, String message) {
        super(message);
        this.field = field;
    }
}
