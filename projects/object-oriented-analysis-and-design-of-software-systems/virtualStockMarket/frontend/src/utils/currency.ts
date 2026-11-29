export const BASE_CURRENCY = 'EUR';

// The value of one unit of each currency in EUR. EUR itself is always 1.
export type ExchangeRates = Record<string, number>;

export function withBaseRate(rates: ExchangeRates): ExchangeRates {
    return {
        ...rates,
        [BASE_CURRENCY]: 1,
    };
}

export function convertAmount(amount: number, fromCurrency: string, toCurrency: string, rates: ExchangeRates): number {
    if (fromCurrency === toCurrency) {
        return amount;
    }

    const fromRate = rates[fromCurrency];
    const toRate = rates[toCurrency];

    if (fromRate === undefined || toRate === undefined) {
        return amount;
    }

    return (amount * fromRate) / toRate;
}
