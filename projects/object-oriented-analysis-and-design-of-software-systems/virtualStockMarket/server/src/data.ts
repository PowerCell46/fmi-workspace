import { readFileSync } from 'node:fs';
import path from 'node:path';
import type {
    Asset,
    DividendRecord,
    HistoryData,
    PortfolioData,
    TransactionRecord,
} from './types';

const DATA_DIR = path.join(__dirname, '..', 'data');

function readJson<T>(fileName: string): T {
    const content = readFileSync(path.join(DATA_DIR, fileName), 'utf-8');

    return JSON.parse(content) as T;
}

export const ASSETS = readJson<Asset[]>('assets.json');

export const DEMO_PORTFOLIO = readJson<PortfolioData>('portfolio.json');

export const DEMO_HISTORY = readJson<HistoryData>('history.json');

export const DEMO_TRANSACTIONS = readJson<TransactionRecord[]>('transactions.json');

export const DEMO_DIVIDENDS = readJson<DividendRecord[]>('dividends.json');
