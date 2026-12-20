type SessionExpiredListener = () => void;

const sessionExpiredListeners = new Set<SessionExpiredListener>();

export function onSessionExpired(listener: SessionExpiredListener): () => void {
    sessionExpiredListeners.add(listener);

    return () => {
        sessionExpiredListeners.delete(listener);
    };
}

// Called when the server rejects the session cookie, for example after a server restart wiped the sessions.
export function expireSession(): void {
    for (const listener of sessionExpiredListeners) {
        listener();
    }
}
