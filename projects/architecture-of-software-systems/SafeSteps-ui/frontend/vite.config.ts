import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const DEV_SERVER_PORT = 5173;

const DEFAULT_API_TARGET = 'http://localhost:4000';

export default defineConfig(({ mode }) => {
    const environment = loadEnv(mode, '.', '');

    return {
        plugins: [react()],
        server: {
            host: '0.0.0.0',
            port: DEV_SERVER_PORT,
            proxy: {
                '/api': environment.API_PROXY_TARGET ?? DEFAULT_API_TARGET,
            },
        },
    };
});
