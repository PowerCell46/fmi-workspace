import { ENDPOINTS } from './endpoints';
import { request } from './request';

export interface CashBalance {
    currency: string;
    amount: number;
}

export interface Holding {
    ticker: string;
    quantity: number;
    averageCost: number;
    currency: string;
}

export interface PortfolioSnapshot {
    baseCurrency: string;
    cash: CashBalance[];
    holdings: Holding[];
}

export interface PortfolioValuePoint {
    recordedAt: string;
    totalAmount: number;
    depositedAmount: number;
    currency: string;
}

export function fetchPortfolio(): Promise<PortfolioSnapshot> {
    return request<PortfolioSnapshot>(ENDPOINTS.portfolio);
}

export function fetchPortfolioHistory(): Promise<PortfolioValuePoint[]> {
    return request<PortfolioValuePoint[]>(ENDPOINTS.portfolioHistory);
}
