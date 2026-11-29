import { useState } from 'react';
import { useMarket } from '../../contexts/MarketContext';
import { usePortfolio } from '../../hooks/usePortfolio';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import BackButton from '../../components/shared/BackButton/BackButton';
import MarketLoadError from '../../components/shared/MarketLoadError/MarketLoadError';
import StockDetail from '../../components/shared/StockDetail/StockDetail';
import { totalCashIn } from '../../utils/cash';
import StockList from './StockList/StockList';
import './DiscoverPage.css';

// Must match the max-width breakpoint in DiscoverPage.css where the layout becomes a single column.
const MOBILE_QUERY = '(max-width: 900px)';

function DiscoverPage() {
    const { assets, prices, status, rates } = useMarket();
    const { portfolio, status: portfolioStatus } = usePortfolio();
    const isMobile = useMediaQuery(MOBILE_QUERY);
    const [pickedTicker, setPickedTicker] = useState<string | null>(null);

    const fallbackTicker = isMobile ? null : (assets[0]?.ticker ?? null);
    const selectedTicker = pickedTicker ?? fallbackTicker;
    const selectedAsset = assets.find((asset) => asset.ticker === selectedTicker) ?? null;
    const isLoading = status === 'loading';
    const isPortfolioPending = portfolioStatus === 'loading';

    function handleSelect(ticker: string) {
        setPickedTicker(ticker);
    }

    function handleBack() {
        setPickedTicker(null);
    }

    function renderDetail() {
        if (!selectedAsset || isPortfolioPending) {
            return null;
        }

        const holding = portfolio?.holdings.find((candidate) => candidate.ticker === selectedAsset.ticker) ?? null;
        const cashAvailable = totalCashIn(portfolio?.cash ?? [], selectedAsset.currency, rates);

        return (
            <>
                {isMobile && (
                    <BackButton
                        label="All stocks"
                        onClick={handleBack}
                    />
                )}
                <StockDetail
                    key={selectedAsset.ticker}
                    asset={selectedAsset}
                    holding={holding}
                    cashAvailable={cashAvailable}
                    isAboutShown
                    isHeaderFlush={false}
                />
            </>
        );
    }

    const isDetailOnly = isMobile && selectedAsset !== null;
    const isListShown = !isDetailOnly;
    const isDetailShown = !isMobile || isDetailOnly;

    if (status === 'error') {
        return (
            <main className="discover-page">
                <MarketLoadError />
            </main>
        );
    }

    return (
        <main className="discover-page">
            {isListShown && (
                <aside className="discover-page-list">
                    <StockList
                        assets={assets}
                        prices={prices}
                        selectedTicker={selectedTicker}
                        isLoading={isLoading}
                        onSelect={handleSelect}
                    />
                </aside>
            )}
            {isDetailShown && <section className="discover-page-detail">{renderDetail()}</section>}
        </main>
    );
}

export default DiscoverPage;
