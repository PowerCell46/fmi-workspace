import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { addLatency, sendError } from './http';
import { authRoutes } from './routes/authRoutes';
import { ledgerRoutes } from './routes/ledgerRoutes';
import { portfolioRoutes } from './routes/portfolioRoutes';
import { publicRoutes } from './routes/publicRoutes';

const API_PREFIX = '/api/v1';

const PAYLOAD_TOO_LARGE_STATUS = 413;

const BAD_REQUEST_STATUS = 400;

const FIRST_SERVER_ERROR_STATUS = 500;

interface HttpError extends Error {
    status?: number;
    statusCode?: number;
}

function clientErrorStatus(error: HttpError): number | null {
    const status = error.status ?? error.statusCode;
    const isClientError = status !== undefined && status >= BAD_REQUEST_STATUS && status < FIRST_SERVER_ERROR_STATUS;

    return isClientError ? status : null;
}

function clientErrorMessage(status: number): string {
    return status === PAYLOAD_TOO_LARGE_STATUS ? 'Request body is too large.' : 'Invalid JSON.';
}

export function createApp(): express.Express {
    const app = express();

    app.use(express.json());
    app.use(API_PREFIX, addLatency);
    app.use(API_PREFIX, publicRoutes);
    app.use(API_PREFIX, authRoutes);
    app.use(API_PREFIX, portfolioRoutes);
    app.use(API_PREFIX, ledgerRoutes);

    app.use((_request: Request, response: Response) => {
        sendError(response, 404, { message: 'Not found' });
    });

    app.use((error: HttpError, _request: Request, response: Response, _next: NextFunction) => {
        const status = clientErrorStatus(error);

        if (status !== null) {
            sendError(response, status, { message: clientErrorMessage(status) });

            return;
        }

        console.error(error);
        sendError(response, 500, { message: 'Something went wrong.' });
    });

    return app;
}
