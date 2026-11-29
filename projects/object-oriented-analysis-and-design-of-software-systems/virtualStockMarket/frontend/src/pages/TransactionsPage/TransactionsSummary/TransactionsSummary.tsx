import type { TransactionsSummary as TransactionsSummaryData } from '../../../api/transactions';
import SummaryColumn from '../../../components/shared/SummaryColumn/SummaryColumn';
import SummarySection from '../../../components/shared/SummarySection/SummarySection';
import type { SummaryState } from '../../../hooks/useSummary';
import { formatCurrency, formatSignedCurrency, gainLossDirection } from '../../../utils/format';
import { pluralize, sortByCurrency } from '../../../utils/summary';

interface TransactionsSummaryProps {
    summary: SummaryState<TransactionsSummaryData>;
}

const SUMMARY_NOTE = 'Realized P/L counts only shares you’ve sold, measured against your average buy price.';

const PLACEHOLDER = '—';

function renderColumn(currencySummary: TransactionsSummaryData) {
    const { currency } = currencySummary;

    return (
        <SummaryColumn
            key={currency}
            currency={currency}
            countLabel={pluralize(currencySummary.trades, 'trade', 'trades')}
            label="Realized P/L"
            value={formatSignedCurrency(currencySummary.realizedPnl, currency)}
            tone={gainLossDirection(currencySummary.realizedPnl)}
            details={[
                { term: 'Spent on buys', value: formatCurrency(currencySummary.spentOnBuys, currency) },
                { term: 'Received from sells', value: formatCurrency(currencySummary.receivedFromSells, currency) },
            ]}
        />
    );
}

function TransactionsSummary({ summary }: TransactionsSummaryProps) {
    if (summary.status === 'error') {
        return null;
    }

    if (summary.status === 'ready' && summary.summaries.length === 0) {
        return null;
    }

    if (summary.status === 'loading') {
        return (
            <SummarySection note={SUMMARY_NOTE}>
                <SummaryColumn
                    currency={PLACEHOLDER}
                    countLabel=""
                    label="Realized P/L"
                    value={PLACEHOLDER}
                    tone="neutral"
                    details={[
                        { term: 'Spent on buys', value: PLACEHOLDER },
                        { term: 'Received from sells', value: PLACEHOLDER },
                    ]}
                />
            </SummarySection>
        );
    }

    return <SummarySection note={SUMMARY_NOTE}>{sortByCurrency(summary.summaries).map(renderColumn)}</SummarySection>;
}

export default TransactionsSummary;
