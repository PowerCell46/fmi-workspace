export type FieldName = 'username' | 'password';

export type FieldErrors = Partial<Record<FieldName, string>>;

interface ErrorBody {
    message?: string;
    fieldErrors?: FieldErrors;
}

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

export async function postJson<T>(url: string, body: unknown): Promise<T> {
    let response: Response;

    try {
        response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

    } catch {
        throw new ApiError(0, GENERIC_ERROR_MESSAGE);
    }

    if (!response.ok) {
        const errorBody = await readErrorBody(response);

        throw new ApiError(
            response.status,
            errorBody.message ?? GENERIC_ERROR_MESSAGE,
            errorBody.fieldErrors,
        );
    }

    return (await response.json()) as T;
}
