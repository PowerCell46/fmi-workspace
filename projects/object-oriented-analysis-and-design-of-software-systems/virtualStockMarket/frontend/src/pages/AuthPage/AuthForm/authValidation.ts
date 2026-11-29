import type { FieldErrors } from '../../../api/request';
import type { AuthMode } from '../authMode';

export interface AuthValues {
    username: string;
    email: string;
    password: string;
}

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MIN_PASSWORD_LENGTH = 8;

function validateSignIn(values: AuthValues): FieldErrors {
    const errors: FieldErrors = {};

    if (values.email.trim() === '') {
        errors.email = 'Enter your email or username.';
    }

    if (values.password === '') {
        errors.password = 'Enter your password.';
    }

    return errors;
}

function validateRegistration(values: AuthValues): FieldErrors {
    const errors: FieldErrors = {};

    if (!USERNAME_PATTERN.test(values.username)) {
        errors.username = 'Use 3–20 letters, numbers or underscores.';
    }

    if (!EMAIL_PATTERN.test(values.email)) {
        errors.email = 'Enter a valid email address.';
    }

    const isPasswordValid = values.password.length >= MIN_PASSWORD_LENGTH
        && /[A-Za-z]/.test(values.password)
        && /\d/.test(values.password);

    if (!isPasswordValid) {
        errors.password = 'Use at least 8 characters, with a letter and a number.';
    }

    return errors;
}

export function validateAuthValues(mode: AuthMode, values: AuthValues): FieldErrors {
    return mode === 'sign-in' ? validateSignIn(values) : validateRegistration(values);
}

export function hasFieldErrors(errors: FieldErrors): boolean {
    return Object.keys(errors).length > 0;
}
