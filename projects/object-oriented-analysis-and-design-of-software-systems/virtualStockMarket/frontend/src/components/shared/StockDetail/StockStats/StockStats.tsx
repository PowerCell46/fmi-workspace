import type { Asset } from '../../../../api/assets';
import {
    formatCompactCount,
    formatCompactCurrency,
    formatCurrency,
} from '../../../../utils/format';
import './StockStats.css';

interface StockStatsProps {
    asset: Asset;
    price: number;
}

function formatDividendYield(dividendYield: number): string {
    return dividendYield > 0 ? `${(dividendYield * 100).toFixed(2)}%` : 'None';
}

function StockStats({ asset, price }: StockStatsProps) {
    const marketCap = asset.sharesOutstanding * price;

    return (
        <dl className="stock-stats">
            <div className="stock-stats-row">
                <dt>Previous close</dt>
                <dd>{formatCurrency(asset.previousClose, asset.currency)}</dd>
            </div>
            <div className="stock-stats-row">
                <dt>Market cap</dt>
                <dd>{formatCompactCurrency(marketCap, asset.currency)}</dd>
            </div>
            <div className="stock-stats-row">
                <dt>Dividend yield</dt>
                <dd>{formatDividendYield(asset.dividendYield)}</dd>
            </div>
            <div className="stock-stats-row">
                <dt>Shares outstanding</dt>
                <dd>{formatCompactCount(asset.sharesOutstanding)}</dd>
            </div>
        </dl>
    );
}

export default StockStats;
