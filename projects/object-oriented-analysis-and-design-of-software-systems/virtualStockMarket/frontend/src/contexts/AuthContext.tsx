import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
    fetchMe,
    login as loginRequest,
    logout as logoutRequest,
    register as registerRequest,
    type AuthResponse,
    type AuthUser,
    type LoginRequest,
    type RegisterRequest,
} from '../api/auth';
import { clearToken, onSessionExpired, readToken, saveToken } from '../api/session';

type AuthStatus = 'loading' | 'signed-in' | 'signed-out';

interface AuthContextValue {
    user: AuthUser | null;
    status: AuthStatus;
    signIn: (credentials: LoginRequest) => Promise<void>;
    signUp: (account: RegisterRequest) => Promise<void>;
    signOut: () => Promise<void>;
}

interface AuthProviderProps {
    children: ReactNode;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [status, setStatus] = useState<AuthStatus>(() => (readToken() ? 'loading' : 'signed-out'));

    useEffect(() => {
        if (!readToken()) {
            return;
        }

        let isCancelled = false;

        fetchMe()
            .then((authUser) => {
                if (isCancelled) {
                    return;
                }

                setUser(authUser);
                setStatus('signed-in');
            })
            .catch(() => {
                if (isCancelled) {
                    return;
                }

                clearToken();
                setStatus('signed-out');
            });

        return () => {
            isCancelled = true;
        };
    }, []);

    // Any request rejected with 401 signs the user out, and RequireAuth then redirects to the sign-in page.
    useEffect(() => onSessionExpired(() => {
        setUser(null);
        setStatus('signed-out');
    }), []);

    function startSession(response: AuthResponse) {
        saveToken(response.token);
        setUser(response.user);
        setStatus('signed-in');
    }

    async function signIn(credentials: LoginRequest) {
        startSession(await loginRequest(credentials));
    }

    async function signUp(account: RegisterRequest) {
        startSession(await registerRequest(account));
    }

    async function signOut() {
        try {
            await logoutRequest();

        } finally {
            clearToken();
            setUser(null);
            setStatus('signed-out');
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
