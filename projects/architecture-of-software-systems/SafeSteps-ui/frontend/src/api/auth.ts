import { ENDPOINTS } from './endpoints';
import { getJson, postEmpty, postJson } from './request';

export interface Credentials {
    username: string;
    password: string;
}

export interface AuthUser {
    username: string;
}

export function login(credentials: Credentials): Promise<AuthUser> {
    return postJson<AuthUser>(ENDPOINTS.auth.login, credentials, true);
}

export function register(credentials: Credentials): Promise<AuthUser> {
    return postJson<AuthUser>(ENDPOINTS.auth.register, credentials, true);
}

export function fetchMe(): Promise<AuthUser> {
    return getJson<AuthUser>(ENDPOINTS.auth.me);
}

export function logout(): Promise<void> {
    return postEmpty(ENDPOINTS.auth.logout);
}
