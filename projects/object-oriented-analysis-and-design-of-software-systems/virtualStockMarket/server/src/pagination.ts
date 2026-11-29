import type { TimedRecord } from './types';

const DEFAULT_LIMIT = 10;

const MIN_LIMIT = 1;

const MAX_LIMIT = 50;

export interface Page<T> {
    items: T[];
    nextCursor: string | null;
}

interface CursorPosition {
    minutesAgo: number;
    id: string;
}

export class InvalidCursorError extends Error {}

function encodeCursor(record: TimedRecord): string {
    return Buffer.from(`${record.minutesAgo}|${record.id}`).toString('base64url');
}

function decodeCursor(cursor: string): CursorPosition {
    const [minutesText, id] = Buffer.from(cursor, 'base64url').toString().split('|');
    const minutesAgo = Number(minutesText);

    if (!id || Number.isNaN(minutesAgo)) {
        throw new InvalidCursorError('Invalid cursor.');
    }

    return { minutesAgo, id };
}

function compareNewestFirst(first: TimedRecord, second: TimedRecord): number {
    if (first.minutesAgo !== second.minutesAgo) {
        return first.minutesAgo - second.minutesAgo;
    }

    return second.id.localeCompare(first.id);
}

function isAfterCursor(record: TimedRecord, position: CursorPosition): boolean {
    return compareNewestFirst(record, position) > 0;
}

export function parseLimit(rawLimit: unknown): number {
    const limit = Number(rawLimit);

    if (!rawLimit || Number.isNaN(limit)) {
        return DEFAULT_LIMIT;
    }

    return Math.min(MAX_LIMIT, Math.max(MIN_LIMIT, Math.floor(limit)));
}

export function paginate<T extends TimedRecord>(records: T[], rawCursor: unknown, limit: number): Page<T> {
    const sorted = records.toSorted(compareNewestFirst);
    const position = typeof rawCursor === 'string' && rawCursor ? decodeCursor(rawCursor) : null;
    const remaining = position ? sorted.filter((record) => isAfterCursor(record, position)) : sorted;
    const items = remaining.slice(0, limit);
    const hasMore = remaining.length > items.length;

    return {
        items,
        nextCursor: hasMore ? encodeCursor(items[items.length - 1]) : null,
    };
}
