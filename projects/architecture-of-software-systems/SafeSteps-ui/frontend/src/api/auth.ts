import { ENDPOINTS } from './endpoints';
import type { Role } from './roles';
import { getJson, postEmpty, postJson } from './request';

export interface Credentials {
    username: string;
    password: string;
}

export interface AuthUser {
    username: string;
    role: Role;
}

interface ServerAuthUser {
    username: string;
    role?: Role;
}

// Shortcut: until the server sends a role, everyone is treated as an administrator so the admin views can be seen.
function withMockRole(serverUser: ServerAuthUser): AuthUser {
    return {
        username: serverUser.username,
        role: serverUser.role ?? 'ADMINISTRATOR',
    };
}

export function login(credentials: Credentials): Promise<AuthUser> {
    return postJson<ServerAuthUser>(ENDPOINTS.auth.login, credentials, true).then(withMockRole);
}

export function register(credentials: Credentials): Promise<AuthUser> {
    return postJson<ServerAuthUser>(ENDPOINTS.auth.register, credentials, true).then(withMockRole);
}

export function fetchMe(): Promise<AuthUser> {
    return getJson<ServerAuthUser>(ENDPOINTS.auth.me).then(withMockRole);
}

export function logout(): Promise<void> {
    return postEmpty(ENDPOINTS.auth.logout);
}
