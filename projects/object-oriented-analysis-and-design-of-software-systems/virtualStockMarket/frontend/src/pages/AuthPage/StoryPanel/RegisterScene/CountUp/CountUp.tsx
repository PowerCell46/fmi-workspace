import { useMarket } from '../../../../../contexts/MarketContext';
import { formatWholeCurrency } from '../../../../../utils/format';
import { useCountUp } from './useCountUp';
import './CountUp.css';

interface CountUpProps {
    isActive: boolean;
}

function CountUp({ isActive }: CountUpProps) {
    const { config } = useMarket();
    const target = config?.startingCash ?? 0;
    const currency = config?.baseCurrency ?? 'EUR';
    const value = useCountUp(target, isActive);

    return <p className="count-up">{formatWholeCurrency(Math.round(value), currency)}</p>;
}

export default CountUp;
