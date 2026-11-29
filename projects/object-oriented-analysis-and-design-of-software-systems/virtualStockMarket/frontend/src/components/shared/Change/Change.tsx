import {
    formatPercent,
    formatSignedAmountWithPercent,
    gainLossDirection,
} from '../../../utils/format';
import './Change.css';

interface ChangeProps {
    price: number;
    previousClose: number;
    currency: string;
    isAmountShown?: boolean;
}

function Change({ price, previousClose, currency, isAmountShown = false }: ChangeProps) {
    const amount = price - previousClose;
    const percent = (amount / previousClose) * 100;

    return (
        <span
            className="change"
            data-direction={gainLossDirection(amount)}
        >
            {isAmountShown ? formatSignedAmountWithPercent(amount, percent, currency) : formatPercent(percent)}
        </span>
    );
}

export default Change;
