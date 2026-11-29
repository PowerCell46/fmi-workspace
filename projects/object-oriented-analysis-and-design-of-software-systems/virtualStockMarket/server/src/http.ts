import type { NextFunction, Request, Response } from 'express';
import { findByToken } from './users';
import type { ErrorBody, UserAccount } from './types';

const DEFAULT_LATENCY_MS = 250;

const BEARER_PREFIX = 'Bearer ';

const latencyMs = Number(process.env.MOCK_LATENCY_MS ?? DEFAULT_LATENCY_MS);

export function sendError(response: Response, status: number, body: ErrorBody): void {
    response.status(status).json(body);
}

export function addLatency(_request: Request, _response: Response, next: NextFunction): void {
    setTimeout(next, latencyMs);
}

export function requireUser(request: Request, response: Response, next: NextFunction): void {
    const header = request.header('Authorization') ?? '';
    const account = header.startsWith(BEARER_PREFIX) ? findByToken(header.slice(BEARER_PREFIX.length)) : undefined;

    if (!account) {
        sendError(response, 401, { message: 'Unauthorized' });

        return;
    }

    response.locals.account = account;
    next();
}

export function currentAccount(response: Response): UserAccount {
    return response.locals.account;
}
