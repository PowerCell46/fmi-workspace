const BASE_URL = import.meta.env.VITE_BASE_API_URL ?? '';

const API_V1 = `${BASE_URL}/api/v1`;

// OpenStreetMap's public tile server needs no key; swap it here if the project outgrows its usage policy.
export const MAP_TILES_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export const ENDPOINTS = {
    auth: {
        login: `${API_V1}/auth/login`,
        register: `${API_V1}/auth/register`,
        logout: `${API_V1}/auth/logout`,
        me: `${API_V1}/auth/me`,
    },
    filedProblems: `${API_V1}/filed-problems`,
} as const;
