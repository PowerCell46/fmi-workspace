import { useMarket } from '../../../contexts/MarketContext';
import TextLinkButton from '../TextLinkButton/TextLinkButton';
import './MarketLoadError.css';

function MarketLoadError() {
    const { retry } = useMarket();

    return (
        <p
            className="market-load-error"
            role="alert"
        >
            Couldn’t load the market.{' '}
            <TextLinkButton onClick={retry}>Try again</TextLinkButton>
        </p>
    );
}

export default MarketLoadError;
