package bg.safesteps.server.models;

import lombok.Value;

@Value
public class UserAccount {

    private final String username;

    private final String passwordHash;
}
