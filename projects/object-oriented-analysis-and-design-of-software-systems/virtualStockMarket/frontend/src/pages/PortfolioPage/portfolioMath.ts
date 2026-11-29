import type { Asset } from '../../api/assets';
import type { CashBalance, Holding, PortfolioValuePoint } from '../../api/portfolio';
import { BASE_CURRENCY, convertAmount, type ExchangeRates } from '../../utils/currency';
import { totalCashIn } from '../../utils/cash';

export type RangeKey = '1D' | '1W' | '1M' | '3M' | 'All';

export interface RangeOption {
    key: RangeKey;
    termLabel: string;
    days: number | null;
}

export interface ProfitLoss {
    amount: number;
    percent: number;
}

export interface HoldingRow {
    holding: Holding;
    asset: Asset;
    price: number;
    marketValue: number;
    profit: number;
    profitPercent: number;
}

export interface PortfolioTotals {
    invested: number;
    cash: number;
    total: number;
}

const MS_PER_DAY = 86_400_000;

export const RANGE_OPTIONS: RangeOption[] = [
    { key: '1D', termLabel: 'today', days: 1 },
    { key: '1W', termLabel: 'past week', days: 7 },
    { key: '1M', termLabel: 'past month', days: 30 },
    { key: '3M', termLabel: 'past 3 months', days: 90 },
    { key: 'All', termLabel: 'all time', days: null },
];

export const DEFAULT_RANGE: RangeOption = RANGE_OPTIONS[2];

export function filterPointsByRange(points: PortfolioValuePoint[], range: RangeOption): PortfolioValuePoint[] {
    const latestPoint = points.at(-1);

    if (range.days === null || !latestPoint) {
        return points;
    }

    const cutoff = Date.parse(latestPoint.recordedAt) - range.days * MS_PER_DAY;

    return points.filter((point) => Date.parse(point.recordedAt) >= cutoff);
}

function percentOf(amount: number, base: number): number {
    return base === 0 ? 0 : (amount / base) * 100;
}

export function computeRangeProfit(
    allPoints: PortfolioValuePoint[],
    rangePoints: PortfolioValuePoint[],
    range: RangeOption,
    liveTotal: number,
): ProfitLoss | null {
    const lastPoint = allPoints.at(-1);
    const firstPoint = rangePoints.at(0);

    if (!lastPoint || !firstPoint) {
        return null;
    }

    if (range.days === null) {
        const amount = liveTotal - lastPoint.depositedAmount;

        return { amount, percent: percentOf(amount, lastPoint.depositedAmount) };
    }

    const added = lastPoint.depositedAmount - firstPoint.depositedAmount;
    const amount = liveTotal - firstPoint.totalAmount - added;

    return { amount, percent: percentOf(amount, firstPoint.totalAmount + added) };
}

export function buildHoldingRow(holding: Holding, asset: Asset, price: number): HoldingRow {
    const profit = (price - holding.averageCost) * holding.quantity;

    return {
        holding,
        asset,
        price,
        marketValue: holding.quantity * price,
        profit,
        profitPercent: percentOf(price - holding.averageCost, holding.averageCost),
    };
}

export function computeTotals(rows: HoldingRow[], cash: CashBalance[], rates: ExchangeRates): PortfolioTotals {
    const invested = rows.reduce(
        (sum, row) => sum + convertAmount(row.marketValue, row.holding.currency, BASE_CURRENCY, rates),
        0,
    );
    const cashTotal = totalCashIn(cash, BASE_CURRENCY, rates);

    return {
        invested,
        cash: cashTotal,
        total: invested + cashTotal,
    };
}

export function sortHoldingsByValue(holdings: Holding[], assets: Asset[], rates: ExchangeRates): Holding[] {
    const closeByTicker = new Map(assets.map((asset) => [asset.ticker, asset.previousClose]));

    function valueOf(holding: Holding): number {
        const value = holding.quantity * (closeByTicker.get(holding.ticker) ?? 0);

        return convertAmount(value, holding.currency, BASE_CURRENCY, rates);
    }

    return holdings.toSorted((first, second) => valueOf(second) - valueOf(first));
}
