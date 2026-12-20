import type { FiledProblemDraft, FiledProblemType } from '../../../api/filedProblems';
import { hasFieldErrors, type FieldErrors } from '../../../api/request';

export interface ReportFormValues {
    image: File | null;
    problemType: FiledProblemType | '';
    latitude: string;
    longitude: string;
    occurredAt: string;
}

export interface ReportValidation {
    errors: FieldErrors;
    draft: FiledProblemDraft | null;
}

// Must match the limits enforced by the server.
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

const MAX_IMAGE_SIZE_MB = 10;

const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

const MAX_OCCURRED_AT_AGE_DAYS = 7;

const MILLIS_PER_DAY = 24 * 60 * 60 * 1000;

const MAX_LATITUDE = 90;

const MAX_LONGITUDE = 180;

export const IMAGE_HINT = `JPEG or PNG, up to ${MAX_IMAGE_SIZE_MB} MB`;

export function validateImage(image: File | null): string | undefined {
    if (!image) {
        return 'Add a photo of the problem.';
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(image.type)) {
        return 'The photo must be a JPEG or PNG.';
    }

    if (image.size > MAX_IMAGE_SIZE_BYTES) {
        return `The photo must be at most ${MAX_IMAGE_SIZE_MB} MB.`;
    }

    return undefined;
}

function parseCoordinate(text: string): number {
    const trimmed = text.trim().replace(',', '.');

    return trimmed === '' ? Number.NaN : Number(trimmed);
}

function validateCoordinate(text: string, label: string, limit: number): string | undefined {
    if (text.trim() === '') {
        return `Enter the ${label}.`;
    }

    const coordinate = parseCoordinate(text);

    if (Number.isNaN(coordinate) || Math.abs(coordinate) > limit) {
        return `The ${label} must be a number between -${limit} and ${limit}.`;
    }

    return undefined;
}

function validateOccurredAt(text: string, now: Date): string | undefined {
    const occurredAt = new Date(text);

    if (!text || Number.isNaN(occurredAt.getTime())) {
        return 'Enter when the problem occurred.';
    }

    if (occurredAt > now) {
        return 'The time cannot be in the future.';
    }

    if (now.getTime() - occurredAt.getTime() > MAX_OCCURRED_AT_AGE_DAYS * MILLIS_PER_DAY) {
        return `The time can be at most ${MAX_OCCURRED_AT_AGE_DAYS} days ago.`;
    }

    return undefined;
}

export function validateReport(values: ReportFormValues, now: Date): ReportValidation {
    const errors: FieldErrors = {
        image: validateImage(values.image),
        problemType: values.problemType ? undefined : 'Choose the type of problem.',
        latitude: validateCoordinate(values.latitude, 'latitude', MAX_LATITUDE),
        longitude: validateCoordinate(values.longitude, 'longitude', MAX_LONGITUDE),
        occurredAt: validateOccurredAt(values.occurredAt, now),
    };

    if (hasFieldErrors(errors) || !values.image || values.problemType === '') {
        return { errors, draft: null };
    }

    return {
        errors,
        draft: {
            image: values.image,
            problemType: values.problemType,
            latitude: parseCoordinate(values.latitude),
            longitude: parseCoordinate(values.longitude),
            occurredAt: new Date(values.occurredAt),
        },
    };
}
