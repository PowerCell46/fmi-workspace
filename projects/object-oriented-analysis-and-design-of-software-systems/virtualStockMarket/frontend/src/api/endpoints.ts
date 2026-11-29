const BASE_URL = import.meta.env.VITE_BASE_API_URL ?? '';

const API_V1 = `${BASE_URL}/api/v1`;

export const ENDPOINTS = {
    config: `${API_V1}/config`,
    assets: `${API_V1}/assets`,
    portfolio: `${API_V1}/portfolio`,
    portfolioHistory: `${API_V1}/portfolio/history`,
    transactions: `${API_V1}/transactions`,
    transactionsSummary: `${API_V1}/transactions/summary`,
    dividends: `${API_V1}/dividends`,
    dividendsSummary: `${API_V1}/dividends/summary`,
    auth: {
        login: `${API_V1}/auth/login`,
        register: `${API_V1}/auth/register`,
        logout: `${API_V1}/auth/logout`,
        me: `${API_V1}/auth/me`,
    },
} as const;

export const EXTERNAL_URLS = {
    tradingViewScript: 'https://s3.tradingview.com/tv.js',
} as const;
