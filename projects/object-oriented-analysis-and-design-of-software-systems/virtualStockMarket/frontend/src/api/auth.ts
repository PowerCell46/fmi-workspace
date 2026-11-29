import { ENDPOINTS } from './endpoints';
import { request } from './request';

export interface AuthUser {
    id: string;
    username: string;
    email: string;
}

export interface AuthResponse {
    token: string;
    user: AuthUser;
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
}

export function login(credentials: LoginRequest): Promise<AuthResponse> {
    return request<AuthResponse>(ENDPOINTS.auth.login, {
        method: 'POST',
        body: credentials,
        isAnonymous: true,
    });
}

export function register(account: RegisterRequest): Promise<AuthResponse> {
    return request<AuthResponse>(ENDPOINTS.auth.register, {
        method: 'POST',
        body: account,
        isAnonymous: true,
    });
}

export function fetchMe(): Promise<AuthUser> {
    return request<AuthUser>(ENDPOINTS.auth.me);
}

export function logout(): Promise<void> {
    return request<void>(ENDPOINTS.auth.logout, { method: 'POST' });
}
