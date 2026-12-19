package bg.safesteps.server.repositories;

import bg.safesteps.server.models.UserAccount;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Repository;

@Repository
public class InMemoryUserRepository {

    private final Map<String, UserAccount> accountsByLowercaseUsername = new ConcurrentHashMap<>();

    public Optional<UserAccount> findByUsername(String username) {
        return Optional.ofNullable(accountsByLowercaseUsername.get(toKey(username)));
    }

    // Returns false when the username is already taken, so two simultaneous sign-ups cannot both win.
    public boolean saveIfAbsent(UserAccount account) {
        return accountsByLowercaseUsername.putIfAbsent(toKey(account.getUsername()), account) == null;
    }

    private String toKey(String username) {
        return username.toLowerCase();
    }
}
