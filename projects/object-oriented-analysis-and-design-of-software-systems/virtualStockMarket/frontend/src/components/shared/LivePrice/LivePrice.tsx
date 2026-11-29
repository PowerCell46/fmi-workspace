import { useState } from 'react';
import { formatCurrency } from '../../../utils/format';
import './LivePrice.css';

type PriceDirection = 'up' | 'down' | 'none';

interface PriceTracker {
    value: number;
    direction: PriceDirection;
}

interface LivePriceProps {
    value: number;
    currency: string;
}

function directionBetween(previousValue: number, value: number): PriceDirection {
    return value > previousValue ? 'up' : 'down';
}

function LivePrice({ value, currency }: LivePriceProps) {
    const [tracker, setTracker] = useState<PriceTracker>({ value, direction: 'none' });
    const hasChanged = tracker.value !== value;
    const direction = hasChanged ? directionBetween(tracker.value, value) : tracker.direction;

    // Adjusting state while rendering is React's supported way to react to a prop change:
    // React re-renders right away with the new state, and the render itself stays free of side effects.
    if (hasChanged) {
        setTracker({ value, direction });
    }

    // Keying on the value restarts the flash animation on every price change.
    return (
        <span
            key={value}
            className="live-price"
            data-direction={direction}
        >
            {formatCurrency(value, currency)}
        </span>
    );
}

export default LivePrice;
