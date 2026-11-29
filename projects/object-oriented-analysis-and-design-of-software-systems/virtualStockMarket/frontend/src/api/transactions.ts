import type { AssetRef } from './assetRef';
import { ENDPOINTS } from './endpoints';
import { buildPageUrl, type Page } from './pagination';
import { request } from './request';

export type OperationType = 'BUY' | 'SELL';

export interface Transaction {
    id: string;
    executedAt: string;
    operationType: OperationType;
    asset: AssetRef;
    sharesAmount: number;
    currency: string;
    priceAt: number;
}

export interface TransactionsSummary {
    currency: string;
    trades: number;
    spentOnBuys: number;
    receivedFromSells: number;
    realizedPnl: number;
}

export function fetchTransactions(cursor: string | null): Promise<Page<Transaction>> {
    return request<Page<Transaction>>(buildPageUrl(ENDPOINTS.transactions, cursor));
}

export function fetchTransactionsSummary(): Promise<TransactionsSummary[]> {
    return request<TransactionsSummary[]>(ENDPOINTS.transactionsSummary);
}
