import { ENDPOINTS } from './endpoints';
import { request } from './request';

export interface Asset {
    ticker: string;
    name: string;
    sector: string;
    industry: string;
    summary: string;
    currency: string;
    previousClose: number;
    marketCap: number;
    dividendYield: number;
    sharesOutstanding: number;
    tradingViewSymbol: string;
    imageUrl: string | null;
}

export function fetchAssets(): Promise<Asset[]> {
    return request<Asset[]>(ENDPOINTS.assets);
}
