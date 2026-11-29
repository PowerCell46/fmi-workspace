import type { Holding } from '../../../../api/portfolio';
import {
    formatCurrency,
    formatShares,
    formatSignedAmountWithPercent,
    gainLossDirection,
} from '../../../../utils/format';
import './PositionBlock.css';

interface PositionBlockProps {
    ticker: string;
    holding: Holding | null;
    price: number;
    currency: string;
}

function PositionBlock({ ticker, holding, price, currency }: PositionBlockProps) {
    if (!holding) {
        return (
            <div className="position-block">
                <p className="position-block-empty">You don’t own {ticker} yet.</p>
            </div>
        );
    }

    const profitLoss = (price - holding.averageCost) * holding.quantity;
    const profitLossPercent = ((price - holding.averageCost) / holding.averageCost) * 100;

    return (
        <div className="position-block">
            <h4 className="position-block-title">Your position</h4>
            <dl className="position-block-rows">
                <div className="position-block-row">
                    <dt>Shares</dt>
                    <dd>{formatShares(holding.quantity)}</dd>
                </div>
                <div className="position-block-row">
                    <dt>Avg cost</dt>
                    <dd>{formatCurrency(holding.averageCost, currency)}</dd>
                </div>
                <div className="position-block-row">
                    <dt>Market value</dt>
                    <dd>{formatCurrency(price * holding.quantity, currency)}</dd>
                </div>
                <div
                    className="position-block-row"
                    data-total="true"
                >
                    <dt>P/L</dt>
                    <dd data-direction={gainLossDirection(profitLoss)}>
                        {formatSignedAmountWithPercent(profitLoss, profitLossPercent, currency)}
                    </dd>
                </div>
            </dl>
        </div>
    );
}

export default PositionBlock;
