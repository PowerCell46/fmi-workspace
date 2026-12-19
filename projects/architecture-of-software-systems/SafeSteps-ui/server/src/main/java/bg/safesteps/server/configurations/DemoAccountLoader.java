package bg.safesteps.server.configurations;

import bg.safesteps.server.services.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DemoAccountLoader implements CommandLineRunner {

    private static final String DEMO_USERNAME = "demo";

    private static final String DEMO_PASSWORD = "Demo1234!";

    private final AuthService authService;

    @Override
    public void run(String... args) {
        authService.register(DEMO_USERNAME, DEMO_PASSWORD);
    }
}
