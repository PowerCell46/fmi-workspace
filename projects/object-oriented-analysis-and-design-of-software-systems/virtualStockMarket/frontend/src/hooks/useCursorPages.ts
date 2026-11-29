import { useEffect, useState } from 'react';
import type { Page } from '../api/pagination';

type CursorPagesStatus = 'loading' | 'ready' | 'error';

type FetchPage<Item> = (cursor: string | null) => Promise<Page<Item>>;

interface CursorPages<Item> {
    items: Item[];
    status: CursorPagesStatus;
    hasMore: boolean;
    isLoadingMore: boolean;
    hasLoadMoreError: boolean;
    firstFreshIndex: number;
    loadMore: () => void;
}

export function useCursorPages<Item>(fetchPage: FetchPage<Item>): CursorPages<Item> {
    const [items, setItems] = useState<Item[]>([]);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [status, setStatus] = useState<CursorPagesStatus>('loading');
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasLoadMoreError, setHasLoadMoreError] = useState(false);
    const [firstFreshIndex, setFirstFreshIndex] = useState(0);

    useEffect(() => {
        let isCancelled = false;

        fetchPage(null)
            .then((page) => {
                if (isCancelled) {
                    return;
                }

                setItems(page.items);
                setNextCursor(page.nextCursor);
                setStatus('ready');
            })
            .catch(() => {
                if (!isCancelled) {
                    setStatus('error');
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [fetchPage]);

    async function loadMoreItems() {
        setIsLoadingMore(true);
        setHasLoadMoreError(false);

        try {
            const page = await fetchPage(nextCursor);

            setFirstFreshIndex(items.length);
            setItems([...items, ...page.items]);
            setNextCursor(page.nextCursor);

        } catch {
            setHasLoadMoreError(true);

        } finally {
            setIsLoadingMore(false);
        }
    }

    function loadMore() {
        if (isLoadingMore || nextCursor === null) {
            return;
        }

        void loadMoreItems();
    }

    return {
        items,
        status,
        hasMore: nextCursor !== null,
        isLoadingMore,
        hasLoadMoreError,
        firstFreshIndex,
        loadMore,
    };
}
