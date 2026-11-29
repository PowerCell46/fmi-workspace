import { ENDPOINTS } from './endpoints';
import { request } from './request';

export interface AppConfig {
    startingCash: number;
    baseCurrency: string;
    exchangeRatesToEur: Record<string, number>;
}

export function fetchConfig(): Promise<AppConfig> {
    return request<AppConfig>(ENDPOINTS.config);
}
