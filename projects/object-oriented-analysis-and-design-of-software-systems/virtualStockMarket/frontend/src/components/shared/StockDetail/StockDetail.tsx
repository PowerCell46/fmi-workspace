import type { Asset } from '../../../api/assets';
import type { Holding } from '../../../api/portfolio';
import { useMarket } from '../../../contexts/MarketContext';
import AssetLogo from '../AssetLogo/AssetLogo';
import PriceBox from './PriceBox/PriceBox';
import StockAbout from './StockAbout/StockAbout';
import StockStats from './StockStats/StockStats';
import TradingViewChart from './TradingViewChart/TradingViewChart';
import './StockDetail.css';

interface StockDetailProps {
    asset: Asset;
    holding: Holding | null;
    cashAvailable: number;
    isAboutShown: boolean;
    isHeaderFlush: boolean;
}

function StockDetail({ asset, holding, cashAvailable, isAboutShown, isHeaderFlush }: StockDetailProps) {
    const { prices } = useMarket();
    const price = prices[asset.ticker] ?? asset.previousClose;

    // Keying on the ticker re-mounts the panel, which replays the fade and closes any open popover.
    return (
        <article
            key={asset.ticker}
            className="stock-detail"
        >
            <header
                className="stock-detail-header"
                data-flush={isHeaderFlush}
            >
                <AssetLogo
                    ticker={asset.ticker}
                    imageUrl={asset.imageUrl}
                    size="large"
                />
                <div className="stock-detail-heading">
                    <h2 className="stock-detail-name">{asset.name}</h2>
                    <p className="stock-detail-meta">
                        {asset.ticker}, {asset.industry}
                    </p>
                </div>
            </header>
            <div className="stock-detail-body">
                <TradingViewChart symbol={asset.tradingViewSymbol} />
                <div className="stock-detail-side">
                    <PriceBox
                        asset={asset}
                        price={price}
                        holding={holding}
                        cashAvailable={cashAvailable}
                    />
                    <StockStats
                        asset={asset}
                        price={price}
                    />
                </div>
            </div>
            {isAboutShown && <StockAbout asset={asset} />}
        </article>
    );
}

export default StockDetail;
