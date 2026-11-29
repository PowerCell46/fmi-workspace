import type { AssetRef } from './assetRef';
import { ENDPOINTS } from './endpoints';
import { buildPageUrl, type Page } from './pagination';
import { request } from './request';

export interface Dividend {
    id: string;
    paidAt: string;
    asset: AssetRef;
    numberOfShares: number;
    currency: string;
    paidAmount: number;
}

export interface DividendsSummary {
    currency: string;
    payouts: number;
    totalReceived: number;
}

export function fetchDividends(cursor: string | null): Promise<Page<Dividend>> {
    return request<Page<Dividend>>(buildPageUrl(ENDPOINTS.dividends, cursor));
}

export function fetchDividendsSummary(): Promise<DividendsSummary[]> {
    return request<DividendsSummary[]>(ENDPOINTS.dividendsSummary);
}
