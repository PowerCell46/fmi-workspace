import type { DividendsSummary as DividendsSummaryData } from '../../../api/dividends';
import SummaryColumn from '../../../components/shared/SummaryColumn/SummaryColumn';
import SummarySection from '../../../components/shared/SummarySection/SummarySection';
import type { SummaryState } from '../../../hooks/useSummary';
import { formatCurrency } from '../../../utils/format';
import { pluralize, sortByCurrency } from '../../../utils/summary';

interface DividendsSummaryProps {
    summary: SummaryState<DividendsSummaryData>;
}

const PLACEHOLDER = '—';

function renderColumn(currencySummary: DividendsSummaryData) {
    const { currency } = currencySummary;

    return (
        <SummaryColumn
            key={currency}
            currency={currency}
            countLabel={pluralize(currencySummary.payouts, 'payout', 'payouts')}
            label="Total received"
            value={formatCurrency(currencySummary.totalReceived, currency)}
            tone="neutral"
        />
    );
}

function DividendsSummary({ summary }: DividendsSummaryProps) {
    if (summary.status === 'error') {
        return null;
    }

    if (summary.status === 'ready' && summary.summaries.length === 0) {
        return null;
    }

    if (summary.status === 'loading') {
        return (
            <SummarySection>
                <SummaryColumn
                    currency={PLACEHOLDER}
                    countLabel=""
                    label="Total received"
                    value={PLACEHOLDER}
                    tone="neutral"
                />
            </SummarySection>
        );
    }

    return <SummarySection>{sortByCurrency(summary.summaries).map(renderColumn)}</SummarySection>;
}

export default DividendsSummary;
