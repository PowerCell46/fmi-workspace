export interface Page<Item> {
    items: Item[];
    nextCursor: string | null;
}

export const PAGE_SIZE = 10;

export function buildPageUrl(baseUrl: string, cursor: string | null): string {
    const params = new URLSearchParams({ limit: String(PAGE_SIZE) });

    if (cursor) {
        params.set('cursor', cursor);
    }

    return `${baseUrl}?${params.toString()}`;
}
