const TOKEN_STORAGE_KEY = 'vsm.token';

type SessionExpiredListener = () => void;

const sessionExpiredListeners = new Set<SessionExpiredListener>();

export function readToken(): string | null {
    try {
        return window.localStorage.getItem(TOKEN_STORAGE_KEY);

    } catch {
        return null;
    }
}

export function saveToken(token: string): void {
    try {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token);

    } catch {
        // Storage can be blocked; the session then lasts until the page reloads.
    }
}

export function clearToken(): void {
    try {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);

    } catch {
        // Nothing stored, nothing to clear.
    }
}

export function onSessionExpired(listener: SessionExpiredListener): () => void {
    sessionExpiredListeners.add(listener);

    return () => {
        sessionExpiredListeners.delete(listener);
    };
}

// Called when the server rejects the stored token, for example after a restart wiped the account.
export function expireSession(): void {
    clearToken();

    for (const listener of sessionExpiredListeners) {
        listener();
    }
}
