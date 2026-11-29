import { useMemo, useState } from 'react';
import type { Asset } from '../../api/assets';
import type { Holding } from '../../api/portfolio';
import BackButton from '../../components/shared/BackButton/BackButton';
import StockDetail from '../../components/shared/StockDetail/StockDetail';
import { useMarket } from '../../contexts/MarketContext';
import { usePortfolio } from '../../hooks/usePortfolio';
import { totalCashIn } from '../../utils/cash';
import { withBaseRate } from '../../utils/currency';
import type { PriceMap } from '../../utils/priceSimulation';
import EmptyPortfolio from './EmptyPortfolio/EmptyPortfolio';
import HoldingsList from './HoldingsList/HoldingsList';
import {
    DEFAULT_RANGE,
    buildHoldingRow,
    computeRangeProfit,
    computeTotals,
    filterPointsByRange,
    sortHoldingsByValue,
    type HoldingRow,
} from './portfolioMath';
import PortfolioSummary from './PortfolioSummary/PortfolioSummary';
import { usePortfolioHistory } from './usePortfolioHistory';
import ValueChartCard from './ValueChartCard/ValueChartCard';
import './PortfolioPage.css';

function buildRows(holdings: Holding[], assetsByTicker: Map<string, Asset>, prices: PriceMap): HoldingRow[] {
    const rows: HoldingRow[] = [];

    for (const holding of holdings) {
        const asset = assetsByTicker.get(holding.ticker);
        const price = prices[holding.ticker];

        if (asset && price !== undefined) {
            rows.push(buildHoldingRow(holding, asset, price));
        }
    }

    return rows;
}

function PortfolioPage() {
    const { status: marketStatus, config, assets, prices, rates } = useMarket();
    const { portfolio, status: portfolioStatus } = usePortfolio();
    const history = usePortfolioHistory();
    const [range, setRange] = useState(DEFAULT_RANGE);
    const [selectedTicker, setSelectedTicker] = useState<string | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    const assetsByTicker = useMemo(
        () => new Map(assets.map((asset) => [asset.ticker, asset])),
        [assets],
    );
    // Sorted once from the previous close and the configured rates, so rows don't jump around on every live tick.
    const sortedHoldings = useMemo(() => {
        if (!portfolio) {
            return [];
        }

        const configuredRates = withBaseRate(config?.exchangeRatesToEur ?? {});

        return sortHoldingsByValue(portfolio.holdings, assets, configuredRates);
    }, [portfolio, assets, config]);
    const rangePoints = useMemo(
        () => filterPointsByRange(history.points, range),
        [history.points, range],
    );

    function handleSelect(ticker: string) {
        setSelectedTicker(ticker);
        setIsDetailOpen(true);
    }

    function handleBack() {
        setIsDetailOpen(false);
    }

    const isLoading = portfolioStatus === 'loading' || marketStatus === 'loading';

    if (portfolioStatus === 'error' || marketStatus === 'error') {
        return (
            <main className="portfolio-page">
                <p className="portfolio-page-message">Couldn’t load your portfolio.</p>
            </main>
        );
    }

    const rows = buildRows(sortedHoldings, assetsByTicker, prices);
    const totals = !isLoading && portfolio ? computeTotals(rows, portfolio.cash, rates) : null;
    const liveTotal = totals ? totals.total : null;
    const profit = liveTotal === null ? null : computeRangeProfit(history.points, rangePoints, range, liveTotal);
    const deposited = history.points.at(-1)?.depositedAmount ?? null;
    const selectedRow = rows.find((row) => row.holding.ticker === selectedTicker) ?? rows.at(0);

    return (
        <main
            className="portfolio-page"
            data-detail-open={isDetailOpen}
        >
            <div className="portfolio-page-top">
                <PortfolioSummary
                    totals={totals}
                    profit={profit}
                    deposited={deposited}
                    rangeLabel={range.termLabel}
                />
                <ValueChartCard
                    points={rangePoints}
                    status={history.status}
                    liveTotal={liveTotal}
                    range={range}
                    onRangeChange={setRange}
                    onRetry={history.retry}
                />
            </div>
            {isLoading && <div className="portfolio-page-placeholder" />}
            {totals && portfolio && rows.length === 0 && <EmptyPortfolio cash={totals.cash} />}
            {totals && portfolio && selectedRow && (
                <div className="portfolio-page-bottom">
                    <div className="portfolio-page-list">
                        <HoldingsList
                            rows={rows}
                            selectedTicker={selectedRow.holding.ticker}
                            onSelect={handleSelect}
                        />
                    </div>
                    <div className="portfolio-page-detail">
                        <div className="portfolio-page-back">
                            <BackButton label="Holdings" onClick={handleBack} />
                        </div>
                        <StockDetail
                            key={selectedRow.holding.ticker}
                            asset={selectedRow.asset}
                            holding={selectedRow.holding}
                            cashAvailable={totalCashIn(portfolio.cash, selectedRow.asset.currency, rates)}
                            isAboutShown={false}
                            isHeaderFlush
                        />
                    </div>
                </div>
            )}
        </main>
    );
}

export default PortfolioPage;
