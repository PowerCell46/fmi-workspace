import { randomUUID } from 'node:crypto';
import type { FieldErrors, PublicUser, UserAccount } from './types';

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MIN_PASSWORD_LENGTH = 8;

const DEMO_USER: UserAccount = {
    id: '3f0c1d52-8a43-4c1e-9b8e-5d9a6c2f7e10',
    username: 'demo',
    email: 'demo@virtualstockmarket.dev',
    password: 'Demo1234!',
    isDemo: true,
};

const accounts: UserAccount[] = [DEMO_USER];

export interface RegistrationInput {
    username: string;
    email: string;
    password: string;
}

export function toPublicUser(account: UserAccount): PublicUser {
    return {
        id: account.id,
        username: account.username,
        email: account.email,
    };
}

export function createToken(account: UserAccount): string {
    return Buffer.from(account.username).toString('base64');
}

export function findByToken(token: string): UserAccount | undefined {
    const username = Buffer.from(token, 'base64').toString().toLowerCase();

    return accounts.find((account) => account.username.toLowerCase() === username);
}

export function findByCredentials(identifier: string, password: string): UserAccount | undefined {
    const normalized = identifier.trim().toLowerCase();

    return accounts.find((account) => {
        const isMatch = account.username.toLowerCase() === normalized || account.email.toLowerCase() === normalized;

        return isMatch && account.password === password;
    });
}

export function validateRegistration(input: RegistrationInput): FieldErrors {
    const errors: FieldErrors = {};

    if (!USERNAME_PATTERN.test(input.username)) {
        errors.username = 'Use 3–20 letters, numbers or underscores.';
    }

    if (!EMAIL_PATTERN.test(input.email)) {
        errors.email = 'Enter a valid email address.';
    }

    const isPasswordValid = input.password.length >= MIN_PASSWORD_LENGTH
        && /[A-Za-z]/.test(input.password)
        && /\d/.test(input.password);

    if (!isPasswordValid) {
        errors.password = 'Use 8+ characters with at least one letter and one number.';
    }

    return errors;
}

export function isUsernameTaken(username: string): boolean {
    return accounts.some((account) => account.username.toLowerCase() === username.toLowerCase());
}

export function isEmailTaken(email: string): boolean {
    return accounts.some((account) => account.email.toLowerCase() === email.toLowerCase());
}

export function createAccount(input: RegistrationInput): UserAccount {
    const account: UserAccount = {
        id: randomUUID(),
        username: input.username,
        email: input.email,
        password: input.password,
        isDemo: false,
    };

    accounts.push(account);

    return account;
}
