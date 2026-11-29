import type { DividendRecord, TransactionRecord } from './types';

interface Position {
    quantity: number;
    cost: number;
}

interface CurrencyTotals {
    trades: number;
    spentOnBuys: number;
    receivedFromSells: number;
    realizedPnl: number;
}

export interface TransactionSummary extends CurrencyTotals {
    currency: string;
}

export interface DividendSummary {
    currency: string;
    payouts: number;
    totalReceived: number;
}

function roundCents(value: number): number {
    return Math.round(value * 100) / 100;
}

function chronological(transactions: TransactionRecord[]): TransactionRecord[] {
    return transactions.toSorted((first, second) => {
        if (first.minutesAgo !== second.minutesAgo) {
            return second.minutesAgo - first.minutesAgo;
        }

        return first.id.localeCompare(second.id);
    });
}

function applyBuy(position: Position, transaction: TransactionRecord): void {
    position.quantity += transaction.sharesAmount;
    position.cost += transaction.sharesAmount * transaction.priceAt;
}

function applySell(position: Position, transaction: TransactionRecord): number {
    const averageCost = position.cost / position.quantity;
    const realized = (transaction.priceAt - averageCost) * transaction.sharesAmount;

    position.cost -= averageCost * transaction.sharesAmount;
    position.quantity -= transaction.sharesAmount;

    return realized;
}

export function summarizeTransactions(transactions: TransactionRecord[]): TransactionSummary[] {
    const totalsByCurrency = new Map<string, CurrencyTotals>();
    const positions = new Map<string, Position>();

    for (const transaction of chronological(transactions)) {
        const totals = totalsByCurrency.get(transaction.currency)
            ?? { trades: 0, spentOnBuys: 0, receivedFromSells: 0, realizedPnl: 0 };
        const position = positions.get(transaction.ticker) ?? { quantity: 0, cost: 0 };
        const amount = transaction.sharesAmount * transaction.priceAt;

        totals.trades += 1;

        if (transaction.operationType === 'BUY') {
            applyBuy(position, transaction);
            totals.spentOnBuys += amount;

        } else {
            totals.realizedPnl += applySell(position, transaction);
            totals.receivedFromSells += amount;
        }

        positions.set(transaction.ticker, position);
        totalsByCurrency.set(transaction.currency, totals);
    }

    return [...totalsByCurrency.entries()].map(([currency, totals]) => ({
        currency,
        trades: totals.trades,
        spentOnBuys: roundCents(totals.spentOnBuys),
        receivedFromSells: roundCents(totals.receivedFromSells),
        realizedPnl: roundCents(totals.realizedPnl),
    }));
}

export function summarizeDividends(dividends: DividendRecord[]): DividendSummary[] {
    const summaries = new Map<string, DividendSummary>();

    for (const dividend of dividends) {
        const summary = summaries.get(dividend.currency)
            ?? { currency: dividend.currency, payouts: 0, totalReceived: 0 };

        summary.payouts += 1;
        summary.totalReceived = roundCents(summary.totalReceived + dividend.paidAmount);
        summaries.set(dividend.currency, summary);
    }

    return [...summaries.values()];
}
