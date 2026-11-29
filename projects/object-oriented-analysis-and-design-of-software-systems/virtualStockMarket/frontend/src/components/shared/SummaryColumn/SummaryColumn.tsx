import './SummaryColumn.css';

export type SummaryTone = 'gain' | 'loss' | 'neutral';

export interface SummaryDetail {
    term: string;
    value: string;
}

interface SummaryColumnProps {
    currency: string;
    countLabel: string;
    label: string;
    value: string;
    tone: SummaryTone;
    details?: SummaryDetail[];
}

function SummaryColumn({ currency, countLabel, label, value, tone, details = [] }: SummaryColumnProps) {
    return (
        <article
            className="summary-column"
            data-has-details={details.length > 0}
        >
            <header className="summary-column-header">
                <span className="summary-column-currency">{currency}</span>
                <span className="summary-column-count">{countLabel}</span>
            </header>
            <p className="summary-column-label">{label}</p>
            <p
                className="summary-column-value"
                data-tone={tone}
            >
                {value}
            </p>
            {details.length > 0 && (
                <dl className="summary-column-details">
                    {details.map((detail) => (
                        <div
                            key={detail.term}
                            className="summary-column-detail"
                        >
                            <dt className="summary-column-term">{detail.term}</dt>
                            <dd className="summary-column-detail-value">{detail.value}</dd>
                        </div>
                    ))}
                </dl>
            )}
        </article>
    );
}

export default SummaryColumn;
