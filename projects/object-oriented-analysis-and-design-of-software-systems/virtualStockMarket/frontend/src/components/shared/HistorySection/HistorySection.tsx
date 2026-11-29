import type { ReactNode } from 'react';
import ListEndLine from '../ListEndLine/ListEndLine';
import LoadMoreButton from '../LoadMoreButton/LoadMoreButton';
import Timeline, { type TimelineEntry } from '../Timeline/Timeline';
import TimelinePlaceholders from '../TimelinePlaceholders/TimelinePlaceholders';
import './HistorySection.css';

type HistoryStatus = 'loading' | 'ready' | 'error';

interface HistorySectionProps {
    entries: TimelineEntry[];
    status: HistoryStatus;
    hasMore: boolean;
    isLoadingMore: boolean;
    hasLoadMoreError: boolean;
    firstFreshIndex: number;
    loadMoreLabel: string;
    endMessage: string;
    emptyNotice: ReactNode;
    onLoadMore: () => void;
}

const LOAD_MORE_ERROR = 'Couldn’t load more. Try again.';

const LOAD_ERROR = 'Couldn’t load this list. Please refresh the page.';

function HistorySection({
    entries,
    status,
    hasMore,
    isLoadingMore,
    hasLoadMoreError,
    firstFreshIndex,
    loadMoreLabel,
    endMessage,
    emptyNotice,
    onLoadMore,
}: HistorySectionProps) {
    if (status === 'loading') {
        return <TimelinePlaceholders />;
    }

    if (status === 'error') {
        return <p className="history-section-error">{LOAD_ERROR}</p>;
    }

    if (entries.length === 0) {
        return <>{emptyNotice}</>;
    }

    return (
        <section aria-label="History">
            <Timeline
                entries={entries}
                firstFreshIndex={firstFreshIndex}
            />
            {hasMore ? (
                <div className="history-section-more">
                    {hasLoadMoreError && <p className="history-section-error">{LOAD_MORE_ERROR}</p>}
                    <LoadMoreButton
                        label={loadMoreLabel}
                        isLoading={isLoadingMore}
                        onClick={onLoadMore}
                    />
                </div>
            ) : (
                <ListEndLine message={endMessage} />
            )}
        </section>
    );
}

export default HistorySection;
