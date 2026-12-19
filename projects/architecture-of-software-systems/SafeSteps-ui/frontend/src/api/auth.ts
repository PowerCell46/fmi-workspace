import { ENDPOINTS } from './endpoints';
import { postJson } from './request';

export interface Credentials {
    username: string;
    password: string;
}

export interface AuthResponse {
    username: string;
}

export function login(credentials: Credentials): Promise<AuthResponse> {
    return postJson<AuthResponse>(ENDPOINTS.auth.login, credentials);
}

export function register(credentials: Credentials): Promise<AuthResponse> {
    return postJson<AuthResponse>(ENDPOINTS.auth.register, credentials);
}
