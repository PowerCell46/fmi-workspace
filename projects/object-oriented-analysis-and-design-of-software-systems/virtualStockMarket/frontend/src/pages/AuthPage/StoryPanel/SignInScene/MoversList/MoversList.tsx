import type { Asset } from '../../../../../api/assets';
import Change from '../../../../../components/shared/Change/Change';
import MarketLoadError from '../../../../../components/shared/MarketLoadError/MarketLoadError';
import { useMarket } from '../../../../../contexts/MarketContext';
import type { PriceMap } from '../../../../../utils/priceSimulation';
import './MoversList.css';

const MOVERS_COUNT = 4;

function dayChangeRatio(asset: Asset, prices: PriceMap): number {
    const price = prices[asset.ticker] ?? asset.previousClose;

    return (price - asset.previousClose) / asset.previousClose;
}

function biggestMovers(assets: Asset[], prices: PriceMap): Asset[] {
    return assets
        .toSorted((first, second) => Math.abs(dayChangeRatio(second, prices)) - Math.abs(dayChangeRatio(first, prices)))
        .slice(0, MOVERS_COUNT);
}

function MoversList() {
    const { assets, prices, status } = useMarket();
    const movers = biggestMovers(assets, prices);

    if (status === 'error') {
        return <MarketLoadError />;
    }

    return (
        <ul className="movers-list">
            {movers.map((asset) => (
                <li
                    key={asset.ticker}
                    className="movers-list-row"
                >
                    <span className="movers-list-ticker">{asset.ticker}</span>
                    <span className="movers-list-name">{asset.name}</span>
                    <span className="movers-list-change">
                        <Change
                            price={prices[asset.ticker] ?? asset.previousClose}
                            previousClose={asset.previousClose}
                            currency={asset.currency}
                        />
                    </span>
                </li>
            ))}
        </ul>
    );
}

export default MoversList;
