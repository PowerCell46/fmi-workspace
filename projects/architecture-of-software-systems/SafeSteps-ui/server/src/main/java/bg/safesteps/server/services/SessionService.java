package bg.safesteps.server.services;

import bg.safesteps.server.exceptions.UnauthenticatedException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

@Service
public class SessionService {

    private final Map<String, String> usernamesBySessionToken = new ConcurrentHashMap<>();

    public String start(String username) {
        String sessionToken = UUID.randomUUID().toString();

        usernamesBySessionToken.put(sessionToken, username);

        return sessionToken;
    }

    public void end(String sessionToken) {
        if (sessionToken != null) {
            usernamesBySessionToken.remove(sessionToken);
        }
    }

    public String requireUsername(String sessionToken) {
        String username = sessionToken == null ? null : usernamesBySessionToken.get(sessionToken);

        if (username == null) {
            throw new UnauthenticatedException();
        }

        return username;
    }
}
