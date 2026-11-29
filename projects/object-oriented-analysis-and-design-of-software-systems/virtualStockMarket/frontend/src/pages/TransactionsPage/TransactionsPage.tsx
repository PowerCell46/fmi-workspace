import {
    fetchTransactions,
    fetchTransactionsSummary,
    type Transaction,
} from '../../api/transactions';
import EmptyNotice from '../../components/shared/EmptyNotice/EmptyNotice';
import HistoryLayout from '../../components/shared/HistoryLayout/HistoryLayout';
import HistorySection from '../../components/shared/HistorySection/HistorySection';
import TextLink from '../../components/shared/TextLink/TextLink';
import type { TimelineEntry } from '../../components/shared/Timeline/Timeline';
import { useCursorPages } from '../../hooks/useCursorPages';
import { useSummary } from '../../hooks/useSummary';
import { ROUTES } from '../../routes';
import { formatCurrency, formatFullDate, formatShares, formatSignedCurrency } from '../../utils/format';
import TransactionsSummary from './TransactionsSummary/TransactionsSummary';

function toTimelineEntry(transaction: Transaction): TimelineEntry {
    const { operationType, currency, priceAt, sharesAmount } = transaction;
    const total = sharesAmount * priceAt;
    const isBuy = operationType === 'BUY';

    return {
        id: transaction.id,
        occurredAt: transaction.executedAt,
        verb: isBuy ? 'Bought' : 'Sold',
        ticker: transaction.asset.ticker,
        detail: `${formatShares(sharesAmount)} at ${formatCurrency(priceAt, currency)} each`,
        amount: formatSignedCurrency(isBuy ? -total : total, currency),
        currency,
    };
}

function endMessageFor(oldest: Transaction | undefined): string {
    if (!oldest) {
        return '';
    }

    return `That’s everything. Your first transaction was on ${formatFullDate(oldest.executedAt)}.`;
}

function TransactionsPage() {
    const pages = useCursorPages(fetchTransactions);
    const summary = useSummary(fetchTransactionsSummary);
    const isEmpty = pages.status === 'ready' && pages.items.length === 0;

    return (
        <HistoryLayout
            title="Transactions"
            subtitle="Every buy and sell on your account, newest first."
        >
            {!isEmpty && <TransactionsSummary summary={summary} />}
            <HistorySection
                entries={pages.items.map(toTimelineEntry)}
                status={pages.status}
                hasMore={pages.hasMore}
                isLoadingMore={pages.isLoadingMore}
                hasLoadMoreError={pages.hasLoadMoreError}
                firstFreshIndex={pages.firstFreshIndex}
                loadMoreLabel="Load earlier transactions"
                endMessage={endMessageFor(pages.items.at(-1))}
                emptyNotice={(
                    <EmptyNotice
                        variant="plain"
                        title="No transactions yet."
                        hint="Your trades will appear here after your first order."
                    >
                        <TextLink to={ROUTES.discover}>Browse stocks in Discover</TextLink>
                    </EmptyNotice>
                )}
                onLoadMore={pages.loadMore}
            />
        </HistoryLayout>
    );
}

export default TransactionsPage;
