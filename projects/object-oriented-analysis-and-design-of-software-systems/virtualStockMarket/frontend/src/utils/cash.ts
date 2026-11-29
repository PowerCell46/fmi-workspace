import type { CashBalance } from '../api/portfolio';
import { convertAmount, type ExchangeRates } from './currency';

export function totalCashIn(cash: CashBalance[], currency: string, rates: ExchangeRates): number {
    return cash.reduce(
        (total, balance) => total + convertAmount(balance.amount, balance.currency, currency, rates),
        0,
    );
}
