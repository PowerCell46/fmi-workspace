package bg.safesteps.server.exceptions;

import bg.safesteps.server.DTOs.response.ErrorResponseDTO;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<ErrorResponseDTO> handleInvalidCredentials(InvalidCredentialsException ex) {
        return buildResponse(HttpStatus.UNAUTHORIZED, ex.getMessage(), Map.of());
    }

    @ExceptionHandler(UsernameTakenException.class)
    public ResponseEntity<ErrorResponseDTO> handleUsernameTaken(UsernameTakenException ex) {
        return buildResponse(HttpStatus.CONFLICT, ex.getMessage(), Map.of("username", ex.getMessage()));
    }

    @ExceptionHandler(UnauthenticatedException.class)
    public ResponseEntity<ErrorResponseDTO> handleUnauthenticated(UnauthenticatedException ex) {
        return buildResponse(HttpStatus.UNAUTHORIZED, ex.getMessage(), Map.of());
    }

    @ExceptionHandler(InvalidFiledProblemFieldException.class)
    public ResponseEntity<ErrorResponseDTO> handleInvalidFiledProblemField(InvalidFiledProblemFieldException ex) {
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Please fix the highlighted fields.",
                Map.of(ex.getField(), ex.getMessage())
        );
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponseDTO> handleUploadTooLarge(MaxUploadSizeExceededException ex) {
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Please fix the highlighted fields.",
                Map.of("image", "The photo must be at most 10 MB.")
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponseDTO> handleInvalidBody(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();

        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(fieldError.getField(), toSentence(fieldError));
        }

        return buildResponse(HttpStatus.BAD_REQUEST, "Please fix the highlighted fields.", fieldErrors);
    }

    private String toSentence(FieldError fieldError) {
        String field = fieldError.getField();
        String message = fieldError.isBindingFailure() ? "is invalid" : fieldError.getDefaultMessage();

        return Character.toUpperCase(field.charAt(0)) + field.substring(1) + " " + message + ".";
    }

    private ResponseEntity<ErrorResponseDTO> buildResponse(
            HttpStatus status,
            String message,
            Map<String, String> fieldErrors
    ) {
        return ResponseEntity
                .status(status)
                .body(new ErrorResponseDTO(message, fieldErrors));
    }
}
