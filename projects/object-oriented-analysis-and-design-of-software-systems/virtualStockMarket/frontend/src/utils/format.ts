const MINUS_SIGN = '−';

const MAX_SHARE_DECIMALS = 4;

const MIN_PER_SHARE_DECIMALS = 2;

const CURRENCY_FORMATTERS = new Map<string, Intl.NumberFormat>();

const WHOLE_CURRENCY_FORMATTERS = new Map<string, Intl.NumberFormat>();

// Creating an Intl.NumberFormat is expensive, so each one is built once per currency and reused.
function cachedFormatter(
    cache: Map<string, Intl.NumberFormat>,
    currency: string,
    options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
    const cached = cache.get(currency);

    if (cached) {
        return cached;
    }

    const created = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        ...options,
    });

    cache.set(currency, created);

    return created;
}

function currencyFormatter(currency: string): Intl.NumberFormat {
    return cachedFormatter(CURRENCY_FORMATTERS, currency, {});
}

function signOf(value: number): string {
    return value < 0 ? MINUS_SIGN : '+';
}

export function formatCurrency(amount: number, currency: string): string {
    return currencyFormatter(currency).format(amount);
}

export function formatWholeCurrency(amount: number, currency: string): string {
    return cachedFormatter(WHOLE_CURRENCY_FORMATTERS, currency, { maximumFractionDigits: 0 }).format(amount);
}

export function formatSignedCurrency(amount: number, currency: string): string {
    return `${signOf(amount)}${formatCurrency(Math.abs(amount), currency)}`;
}

export function formatPercent(percent: number): string {
    return `${signOf(percent)}${Math.abs(percent).toFixed(2)}%`;
}

export function formatSignedAmountWithPercent(amount: number, percent: number, currency: string): string {
    return `${formatSignedCurrency(amount, currency)} (${formatPercent(percent)})`;
}

export function formatShareCount(shares: number): string {
    return new Intl.NumberFormat('en-US', {
        maximumFractionDigits: MAX_SHARE_DECIMALS,
    }).format(shares);
}

export function formatShares(shares: number): string {
    const label = shares === 1 ? 'share' : 'shares';

    return `${formatShareCount(shares)} ${label}`;
}

export function formatPerShareAmount(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: MIN_PER_SHARE_DECIMALS,
        maximumFractionDigits: MAX_SHARE_DECIMALS,
    }).format(amount);
}

const COMPACT_UNITS = [
    { threshold: 1e12, suffix: 'T' },
    { threshold: 1e9, suffix: 'B' },
    { threshold: 1e6, suffix: 'M' },
];

function compactValue(value: number): string | null {
    const unit = COMPACT_UNITS.find((candidate) => value >= candidate.threshold);

    if (!unit) {
        return null;
    }

    return `${(value / unit.threshold).toFixed(2)}${unit.suffix}`;
}

export function currencySymbol(currency: string): string {
    const symbolPart = currencyFormatter(currency)
        .formatToParts(0)
        .find((part) => part.type === 'currency');

    return symbolPart?.value ?? currency;
}

export function formatCompactCurrency(value: number, currency: string): string {
    const compact = compactValue(value);

    return compact ? `${currencySymbol(currency)}${compact}` : formatCurrency(value, currency);
}

export function formatCompactCount(value: number): string {
    return compactValue(value) ?? formatShareCount(value);
}

export function formatTime(isoDate: string): string {
    return new Date(isoDate).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
}

function startOfDay(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function dayKey(isoDate: string): number {
    return startOfDay(new Date(isoDate));
}

export function formatDayLabel(isoDate: string, now: Date = new Date()): string {
    const date = new Date(isoDate);
    const dayDifference = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);

    if (dayDifference === 0) {
        return 'Today';
    }

    if (dayDifference === 1) {
        return 'Yesterday';
    }

    const isCurrentYear = date.getFullYear() === now.getFullYear();

    return date.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: isCurrentYear ? undefined : 'numeric',
    });
}

export function formatFullDate(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export function gainLossDirection(value: number): 'gain' | 'loss' {
    return value < 0 ? 'loss' : 'gain';
}
