import type { ReactNode } from 'react';
import './SummarySection.css';

interface SummarySectionProps {
    children: ReactNode;
    note?: string;
}

function SummarySection({ children, note }: SummarySectionProps) {
    return (
        <section className="summary-section">
            <h2 className="summary-section-heading">Totals by currency</h2>
            <div className="summary-section-box">{children}</div>
            {note && <p className="summary-section-note">{note}</p>}
        </section>
    );
}

export default SummarySection;
