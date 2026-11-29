import { Router } from 'express';
import type { Response } from 'express';
import { currentAccount, requireUser, sendError } from '../http';
import {
    createAccount,
    createToken,
    findByCredentials,
    isEmailTaken,
    isUsernameTaken,
    toPublicUser,
    validateRegistration,
} from '../users';
import type { RegistrationInput } from '../users';
import type { UserAccount } from '../types';

export const authRoutes = Router();

function readText(value: unknown): string {
    return typeof value === 'string' ? value : '';
}

function sendSession(response: Response, status: number, account: UserAccount): void {
    response.status(status).json({
        token: createToken(account),
        user: toPublicUser(account),
    });
}

function readRegistration(body: Record<string, unknown>): RegistrationInput {
    return {
        username: readText(body.username).trim(),
        email: readText(body.email).trim(),
        password: readText(body.password),
    };
}

authRoutes.post('/auth/login', (request, response) => {
    const account = findByCredentials(readText(request.body?.username), readText(request.body?.password));

    if (!account) {
        sendError(response, 401, { message: 'Wrong username, email or password.' });

        return;
    }

    sendSession(response, 200, account);
});

authRoutes.post('/auth/register', (request, response) => {
    const input = readRegistration(request.body ?? {});
    const fieldErrors = validateRegistration(input);

    if (Object.keys(fieldErrors).length > 0) {
        sendError(response, 400, { message: 'Please fix the highlighted fields.', fieldErrors });

        return;
    }

    if (isUsernameTaken(input.username)) {
        const message = 'That username is taken.';

        sendError(response, 409, { message, fieldErrors: { username: message } });

        return;
    }

    if (isEmailTaken(input.email)) {
        const message = 'That email is already registered.';

        sendError(response, 409, { message, fieldErrors: { email: message } });

        return;
    }

    sendSession(response, 201, createAccount(input));
});

authRoutes.get('/auth/me', requireUser, (_request, response) => {
    response.json(toPublicUser(currentAccount(response)));
});

authRoutes.post('/auth/logout', requireUser, (_request, response) => {
    response.status(204).end();
});
