import type { Credentials } from '../../../api/auth';
import type { FieldErrors } from '../../../api/request';
import type { RuleCheck } from '../../../components/RuleList/ruleCheck';
import type { AuthMode } from '../authMode';

const USERNAME_MIN_LENGTH = 3;

const USERNAME_MAX_LENGTH = 30;

const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;

const PASSWORD_MIN_LENGTH = 8;

const PASSWORD_MAX_LENGTH = 128;

export const USERNAME_RULES: RuleCheck[] = [
    {
        id: 'length',
        label: `${USERNAME_MIN_LENGTH}–${USERNAME_MAX_LENGTH} characters`,
        isMet: (value) => value.length >= USERNAME_MIN_LENGTH && value.length <= USERNAME_MAX_LENGTH,
    },
    {
        id: 'chars',
        label: 'Letters, numbers, dot, dash, underscore',
        isMet: (value) => USERNAME_PATTERN.test(value),
    },
];

export const PASSWORD_RULES: RuleCheck[] = [
    {
        id: 'length',
        label: `At least ${PASSWORD_MIN_LENGTH} characters`,
        isMet: (value) => value.length >= PASSWORD_MIN_LENGTH && value.length <= PASSWORD_MAX_LENGTH,
    },
];

export function hasFieldErrors(errors: FieldErrors): boolean {
    return Object.values(errors).some(Boolean);
}

function validateUsername(username: string, mode: AuthMode): string | undefined {
    if (!username) {
        return 'Enter your username.';
    }

    if (mode === 'login') {
        return undefined;
    }

    if (username.length < USERNAME_MIN_LENGTH || username.length > USERNAME_MAX_LENGTH) {
        return `Username must be ${USERNAME_MIN_LENGTH}–${USERNAME_MAX_LENGTH} characters.`;
    }

    if (!USERNAME_PATTERN.test(username)) {
        return 'Use only letters, numbers, dot, dash or underscore.';
    }

    return undefined;
}

function validatePassword(password: string, mode: AuthMode): string | undefined {
    if (!password) {
        return 'Enter your password.';
    }

    if (mode === 'login') {
        return undefined;
    }

    if (password.length < PASSWORD_MIN_LENGTH) {
        return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
    }

    if (password.length > PASSWORD_MAX_LENGTH) {
        return `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`;
    }

    return undefined;
}

export function validateCredentials(mode: AuthMode, credentials: Credentials): FieldErrors {
    return {
        username: validateUsername(credentials.username, mode),
        password: validatePassword(credentials.password, mode),
    };
}
