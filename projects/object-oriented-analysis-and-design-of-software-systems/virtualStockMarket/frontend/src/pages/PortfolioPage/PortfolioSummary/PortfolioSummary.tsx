import LivePrice from '../../../components/shared/LivePrice/LivePrice';
import { BASE_CURRENCY } from '../../../utils/currency';
import {
    formatCurrency,
    formatSignedAmountWithPercent,
    gainLossDirection,
} from '../../../utils/format';
import type { PortfolioTotals, ProfitLoss } from '../portfolioMath';
import './PortfolioSummary.css';

const PLACEHOLDER = '—';

interface PortfolioSummaryProps {
    totals: PortfolioTotals | null;
    profit: ProfitLoss | null;
    deposited: number | null;
    rangeLabel: string;
}

function formatBase(amount: number | null): string {
    return amount === null ? PLACEHOLDER : formatCurrency(amount, BASE_CURRENCY);
}

function PortfolioSummary({ totals, profit, deposited, rangeLabel }: PortfolioSummaryProps) {
    return (
        <section className="portfolio-summary">
            <h1 className="portfolio-summary-title">Portfolio</h1>
            <dl className="portfolio-summary-list">
                <div className="portfolio-summary-row portfolio-summary-lead">
                    <dt className="portfolio-summary-term">Total value</dt>
                    <dd className="portfolio-summary-total">
                        {totals ? <LivePrice value={totals.total} currency={BASE_CURRENCY} /> : PLACEHOLDER}
                    </dd>
                </div>
                <div className="portfolio-summary-row">
                    <dt className="portfolio-summary-term">P/L, {rangeLabel}</dt>
                    <dd
                        className="portfolio-summary-value portfolio-summary-profit"
                        data-direction={profit ? gainLossDirection(profit.amount) : 'none'}
                    >
                        {profit && totals
                            ? formatSignedAmountWithPercent(profit.amount, profit.percent, BASE_CURRENCY)
                            : PLACEHOLDER}
                    </dd>
                </div>
                <div className="portfolio-summary-row">
                    <dt className="portfolio-summary-term">Deposited</dt>
                    <dd className="portfolio-summary-value">{formatBase(deposited)}</dd>
                </div>
                <div className="portfolio-summary-row">
                    <dt className="portfolio-summary-term">Invested in stocks</dt>
                    <dd className="portfolio-summary-value">{formatBase(totals ? totals.invested : null)}</dd>
                </div>
                <div className="portfolio-summary-row">
                    <dt className="portfolio-summary-term">Cash available</dt>
                    <dd className="portfolio-summary-value">{formatBase(totals ? totals.cash : null)}</dd>
                </div>
            </dl>
        </section>
    );
}

export default PortfolioSummary;
