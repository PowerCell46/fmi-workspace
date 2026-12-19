package bg.safesteps.server.services;

import bg.safesteps.server.exceptions.InvalidCredentialsException;
import bg.safesteps.server.exceptions.UsernameTakenException;
import bg.safesteps.server.models.UserAccount;
import bg.safesteps.server.repositories.InMemoryUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final PasswordEncoder passwordEncoder;

    private final InMemoryUserRepository userRepository;

    public UserAccount register(String username, String password) {
        UserAccount account = new UserAccount(username, passwordEncoder.encode(password));

        if (!userRepository.saveIfAbsent(account)) {
            throw new UsernameTakenException();
        }

        return account;
    }

    public UserAccount login(String username, String password) {
        return userRepository
                .findByUsername(username)
                .filter(account -> passwordEncoder.matches(password, account.getPasswordHash()))
                .orElseThrow(InvalidCredentialsException::new);
    }
}
