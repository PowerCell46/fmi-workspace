import type { Asset } from '../api/assets';
import { BASE_CURRENCY, type ExchangeRates } from './currency';

export type PriceMap = Record<string, number>;

const INITIAL_SPREAD = 0.012;

const TICK_VOLATILITY = 0.0006;

const PULL_TOWARD_ANCHOR = 0.02;

const RATE_VOLATILITY = 0.0002;

const MIN_PRICE = 0.01;

function randomBetween(low: number, high: number): number {
    return low + Math.random() * (high - low);
}

function roundCents(value: number): number {
    return Math.round(value * 100) / 100;
}

export function createInitialPrices(assets: Asset[]): PriceMap {
    const prices: PriceMap = {};

    for (const asset of assets) {
        const offset = randomBetween(-INITIAL_SPREAD, INITIAL_SPREAD);

        prices[asset.ticker] = roundCents(asset.previousClose * (1 + offset));
    }

    return prices;
}

export function nextPrices(current: PriceMap, anchors: PriceMap): PriceMap {
    const next: PriceMap = {};

    for (const [ticker, price] of Object.entries(current)) {
        const anchor = anchors[ticker] ?? price;
        const noise = randomBetween(-TICK_VOLATILITY, TICK_VOLATILITY);
        const pull = ((anchor - price) / anchor) * PULL_TOWARD_ANCHOR;

        next[ticker] = Math.max(MIN_PRICE, roundCents(price * (1 + noise + pull)));
    }

    return next;
}

function nextRate(current: number, anchor: number): number {
    const noise = randomBetween(-RATE_VOLATILITY, RATE_VOLATILITY);
    const pull = ((anchor - current) / anchor) * PULL_TOWARD_ANCHOR;

    return current * (1 + noise + pull);
}

export function nextRates(current: ExchangeRates, anchors: ExchangeRates): ExchangeRates {
    const next: ExchangeRates = {};

    for (const [currency, rate] of Object.entries(current)) {
        next[currency] = currency === BASE_CURRENCY ? rate : nextRate(rate, anchors[currency] ?? rate);
    }

    return next;
}
