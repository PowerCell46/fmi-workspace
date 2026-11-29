import { Router } from 'express';
import type { Request, Response } from 'express';
import { DEMO_DIVIDENDS, DEMO_TRANSACTIONS } from '../data';
import { currentAccount, requireUser, sendError } from '../http';
import { InvalidCursorError, paginate, parseLimit } from '../pagination';
import { summarizeDividends, summarizeTransactions } from '../summaries';
import { isoMinutesAgo } from '../time';
import type { DividendRecord, TransactionRecord } from '../types';

export const ledgerRoutes = Router();

function toTransaction(record: TransactionRecord) {
    return {
        id: record.id,
        executedAt: isoMinutesAgo(record.minutesAgo),
        operationType: record.operationType,
        asset: { ticker: record.ticker },
        sharesAmount: record.sharesAmount,
        currency: record.currency,
        priceAt: record.priceAt,
    };
}

function toDividend(record: DividendRecord) {
    return {
        id: record.id,
        paidAt: isoMinutesAgo(record.minutesAgo),
        asset: { ticker: record.ticker },
        numberOfShares: record.numberOfShares,
        currency: record.currency,
        paidAmount: record.paidAmount,
    };
}

function sendPage<T extends TransactionRecord | DividendRecord, R>(
    request: Request,
    response: Response,
    records: T[],
    mapRecord: (record: T) => R,
): void {
    try {
        const page = paginate(records, request.query.cursor, parseLimit(request.query.limit));

        response.json({
            items: page.items.map(mapRecord),
            nextCursor: page.nextCursor,
        });

    } catch (error) {
        if (error instanceof InvalidCursorError) {
            sendError(response, 400, { message: error.message });

            return;
        }

        throw error;
    }
}

function transactionsOf(response: Response): TransactionRecord[] {
    return currentAccount(response).isDemo ? DEMO_TRANSACTIONS : [];
}

function dividendsOf(response: Response): DividendRecord[] {
    return currentAccount(response).isDemo ? DEMO_DIVIDENDS : [];
}

ledgerRoutes.get('/transactions', requireUser, (request, response) => {
    sendPage(request, response, transactionsOf(response), toTransaction);
});

ledgerRoutes.get('/transactions/summary', requireUser, (_request, response) => {
    response.json(summarizeTransactions(transactionsOf(response)));
});

ledgerRoutes.get('/dividends', requireUser, (request, response) => {
    sendPage(request, response, dividendsOf(response), toDividend);
});

ledgerRoutes.get('/dividends/summary', requireUser, (_request, response) => {
    response.json(summarizeDividends(dividendsOf(response)));
});
