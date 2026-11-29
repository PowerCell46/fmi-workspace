import { expireSession, readToken } from './session';

export interface FieldErrors {
    username?: string;
    email?: string;
    password?: string;
}

interface ErrorBody {
    message?: string;
    fieldErrors?: FieldErrors;
}

interface RequestOptions {
    method?: 'GET' | 'POST';
    body?: unknown;
    isAnonymous?: boolean;
}

const UNAUTHORIZED_STATUS = 401;

const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';

export class ApiError extends Error {
    readonly status: number;
    readonly fieldErrors: FieldErrors;

    constructor(status: number, message: string, fieldErrors: FieldErrors = {}) {
        super(message);
        this.status = status;
        this.fieldErrors = fieldErrors;
    }
}

async function readErrorBody(response: Response): Promise<ErrorBody> {
    try {
        return (await response.json()) as ErrorBody;

    } catch {
        return {};
    }
}

function buildHeaders(hasBody: boolean, token: string | null): Headers {
    const headers = new Headers();

    if (hasBody) {
        headers.set('Content-Type', 'application/json');
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
}

export async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
    const hasBody = options.body !== undefined;
    const token = options.isAnonymous ? null : readToken();
    let response: Response;

    try {
        response = await fetch(url, {
            method: options.method ?? 'GET',
            headers: buildHeaders(hasBody, token),
            body: hasBody ? JSON.stringify(options.body) : undefined,
        });

    } catch {
        throw new ApiError(0, GENERIC_ERROR_MESSAGE);
    }

    // A 401 on a request that carried a token means the session is gone, not that the input was wrong.
    if (response.status === UNAUTHORIZED_STATUS && token) {
        expireSession();
    }

    if (!response.ok) {
        const errorBody = await readErrorBody(response);

        throw new ApiError(
            response.status,
            errorBody.message ?? GENERIC_ERROR_MESSAGE,
            errorBody.fieldErrors,
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return (await response.json()) as T;
}
