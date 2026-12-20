import { expireSession } from './session';

export type FieldName = 'username' | 'password' | 'image' | 'problemType' | 'latitude' | 'longitude' | 'occurredAt';

export type FieldErrors = Partial<Record<FieldName, string>>;

export function hasFieldErrors(errors: FieldErrors): boolean {
    return Object.values(errors).some(Boolean);
}

interface ErrorBody {
    message?: string;
    fieldErrors?: FieldErrors;
}

interface RequestOptions {
    method?: 'GET' | 'POST';
    body?: BodyInit;
    contentType?: string;
    isAnonymous?: boolean;
}

const UNAUTHORIZED_STATUS = 401;

const NO_CONTENT_STATUS = 204;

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

async function send(url: string, options: RequestOptions): Promise<Response> {
    const headers = new Headers();

    if (options.contentType) {
        headers.set('Content-Type', options.contentType);
    }

    try {
        return await fetch(url, {
            method: options.method ?? 'GET',
            headers,
            body: options.body,
        });

    } catch {
        throw new ApiError(0, GENERIC_ERROR_MESSAGE);
    }
}

async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
    const response = await send(url, options);

    // On a request that is not a sign-in attempt, a 401 means the session is gone, not that the input was wrong.
    if (response.status === UNAUTHORIZED_STATUS && !options.isAnonymous) {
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

    if (response.status === NO_CONTENT_STATUS) {
        return undefined as T;
    }

    return (await response.json()) as T;
}

export function getJson<T>(url: string): Promise<T> {
    return request<T>(url);
}

export function postJson<T>(url: string, body: unknown, isAnonymous = false): Promise<T> {
    return request<T>(url, {
        method: 'POST',
        body: JSON.stringify(body),
        contentType: 'application/json',
        isAnonymous,
    });
}

export function postEmpty(url: string): Promise<void> {
    return request<void>(url, { method: 'POST' });
}

export function postForm<T>(url: string, formData: FormData): Promise<T> {
    return request<T>(url, {
        method: 'POST',
        body: formData,
    });
}
