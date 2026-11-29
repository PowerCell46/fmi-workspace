import { fetchDividends, fetchDividendsSummary, type Dividend } from '../../api/dividends';
import EmptyNotice from '../../components/shared/EmptyNotice/EmptyNotice';
import HistoryLayout from '../../components/shared/HistoryLayout/HistoryLayout';
import HistorySection from '../../components/shared/HistorySection/HistorySection';
import type { TimelineEntry } from '../../components/shared/Timeline/Timeline';
import { useCursorPages } from '../../hooks/useCursorPages';
import { useSummary } from '../../hooks/useSummary';
import { formatFullDate, formatPerShareAmount, formatShares, formatSignedCurrency } from '../../utils/format';
import DividendsSummary from './DividendsSummary/DividendsSummary';

function toTimelineEntry(dividend: Dividend): TimelineEntry {
    const { currency, paidAmount, numberOfShares } = dividend;
    const perShareAmount = paidAmount / numberOfShares;

    return {
        id: dividend.id,
        occurredAt: dividend.paidAt,
        verb: 'Dividend from',
        ticker: dividend.asset.ticker,
        detail: `${formatShares(numberOfShares)} at ${formatPerShareAmount(perShareAmount, currency)} per share`,
        amount: formatSignedCurrency(paidAmount, currency),
        currency,
    };
}

function endMessageFor(oldest: Dividend | undefined): string {
    if (!oldest) {
        return '';
    }

    return `That’s everything. Your first dividend was paid on ${formatFullDate(oldest.paidAt)}.`;
}

function DividendsPage() {
    const pages = useCursorPages(fetchDividends);
    const summary = useSummary(fetchDividendsSummary);
    const isEmpty = pages.status === 'ready' && pages.items.length === 0;

    return (
        <HistoryLayout
            title="Dividends"
            subtitle="Every dividend paid into your account, newest first."
        >
            {!isEmpty && <DividendsSummary summary={summary} />}
            <HistorySection
                entries={pages.items.map(toTimelineEntry)}
                status={pages.status}
                hasMore={pages.hasMore}
                isLoadingMore={pages.isLoadingMore}
                hasLoadMoreError={pages.hasLoadMoreError}
                firstFreshIndex={pages.firstFreshIndex}
                loadMoreLabel="Load earlier dividends"
                endMessage={endMessageFor(pages.items.at(-1))}
                emptyNotice={(
                    <EmptyNotice
                        variant="boxed"
                        title="No dividends yet."
                        hint="They appear here when a stock you hold pays one."
                    />
                )}
                onLoadMore={pages.loadMore}
            />
        </HistoryLayout>
    );
}

export default DividendsPage;
