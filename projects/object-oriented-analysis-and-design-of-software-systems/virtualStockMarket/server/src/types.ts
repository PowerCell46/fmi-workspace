export interface Asset {
    ticker: string;
    name: string;
    sector: string;
    industry: string;
    summary: string;
    currency: string;
    previousClose: number;
    marketCap: number;
    dividendYield: number;
    sharesOutstanding: number;
    tradingViewSymbol: string;
    imageUrl: string | null;
}

export interface CashBalance {
    currency: string;
    amount: number;
}

export interface Holding {
    ticker: string;
    quantity: number;
    averageCost: number;
    currency: string;
}

export interface PortfolioData {
    baseCurrency: string;
    cash: CashBalance[];
    holdings: Holding[];
}

export interface HistoryData {
    currency: string;
    points: [number, number, number][];
}

export interface TimedRecord {
    id: string;
    minutesAgo: number;
}

export interface TransactionRecord extends TimedRecord {
    operationType: 'BUY' | 'SELL';
    ticker: string;
    sharesAmount: number;
    currency: string;
    priceAt: number;
}

export interface DividendRecord extends TimedRecord {
    ticker: string;
    numberOfShares: number;
    currency: string;
    paidAmount: number;
}

export interface FieldErrors {
    username?: string;
    email?: string;
    password?: string;
}

export interface ErrorBody {
    message: string;
    fieldErrors?: FieldErrors;
}

export interface UserAccount {
    id: string;
    username: string;
    email: string;
    password: string;
    isDemo: boolean;
}

export interface PublicUser {
    id: string;
    username: string;
    email: string;
}
