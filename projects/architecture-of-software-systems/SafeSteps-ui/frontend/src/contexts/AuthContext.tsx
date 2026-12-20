import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
    fetchMe,
    login as loginRequest,
    logout as logoutRequest,
    register as registerRequest,
    type AuthUser,
    type Credentials,
} from '../api/auth';
import { onSessionExpired } from '../api/session';

type AuthStatus = 'loading' | 'signed-in' | 'signed-out';

interface AuthContextValue {
    user: AuthUser | null;
    status: AuthStatus;
    signIn: (credentials: Credentials) => Promise<void>;
    signUp: (credentials: Credentials) => Promise<void>;
    signOut: () => Promise<void>;
}

interface AuthProviderProps {
    children: ReactNode;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [status, setStatus] = useState<AuthStatus>('loading');

    // The session cookie is HttpOnly, so the only way to know whether a session exists is to ask the server.
    useEffect(() => {
        let isCancelled = false;

        fetchMe()
            .then((authUser) => {
                if (!isCancelled) {
                    startSession(authUser);
                }
            })
            .catch(() => {
                if (!isCancelled) {
                    setStatus('signed-out');
                }
            });

        return () => {
            isCancelled = true;
        };
    }, []);

    useEffect(() => onSessionExpired(endSession), []);

    function startSession(authUser: AuthUser) {
        setUser(authUser);
        setStatus('signed-in');
    }

    function endSession() {
        setUser(null);
        setStatus('signed-out');
    }

    async function signIn(credentials: Credentials) {
        startSession(await loginRequest(credentials));
    }

    async function signUp(credentials: Credentials) {
        startSession(await registerRequest(credentials));
    }

    async function signOut() {
        try {
            await logoutRequest();

        } finally {
            endSession();
        }
    }

    return (
        <AuthContext.Provider value={{ user, status, signIn, signUp, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider.');
    }

    return context;
}
