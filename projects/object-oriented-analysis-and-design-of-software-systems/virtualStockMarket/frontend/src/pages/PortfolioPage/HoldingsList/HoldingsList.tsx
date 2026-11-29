import AssetLogo from '../../../components/shared/AssetLogo/AssetLogo';
import {
    formatCurrency,
    formatShares,
    formatSignedAmountWithPercent,
    gainLossDirection,
} from '../../../utils/format';
import type { HoldingRow } from '../portfolioMath';
import './HoldingsList.css';

interface HoldingsListProps {
    rows: HoldingRow[];
    selectedTicker: string | null;
    onSelect: (ticker: string) => void;
}

function HoldingsList({ rows, selectedTicker, onSelect }: HoldingsListProps) {
    return (
        <section
            className="holdings-list"
            aria-labelledby="holdings-list-heading"
        >
            <h2
                id="holdings-list-heading"
                className="holdings-list-heading"
            >
                Holdings <span className="holdings-list-count">{rows.length}</span>
            </h2>
            <ul>
                {rows.map((row) => (
                    <li key={row.holding.ticker}>
                        <button
                            type="button"
                            className="holdings-list-row"
                            aria-current={row.holding.ticker === selectedTicker ? 'true' : undefined}
                            onClick={() => onSelect(row.holding.ticker)}
                        >
                            <AssetLogo
                                ticker={row.asset.ticker}
                                imageUrl={row.asset.imageUrl}
                                size="small"
                            />
                            <span className="holdings-list-main">
                                <span className="holdings-list-ticker">{row.asset.ticker}</span>
                                <span className="holdings-list-quantity">{formatShares(row.holding.quantity)}</span>
                            </span>
                            <span className="holdings-list-figures">
                                <span className="holdings-list-value">
                                    {formatCurrency(row.marketValue, row.holding.currency)}
                                </span>
                                <span
                                    className="holdings-list-profit"
                                    data-direction={gainLossDirection(row.profit)}
                                >
                                    {formatSignedAmountWithPercent(row.profit, row.profitPercent, row.holding.currency)}
                                </span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default HoldingsList;
