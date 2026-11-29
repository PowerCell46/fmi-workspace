interface HasCurrency {
    currency: string;
}

const CURRENCY_ORDER = ['USD', 'EUR', 'GBP'];

function currencyRank(currency: string): number {
    const index = CURRENCY_ORDER.indexOf(currency);

    return index === -1 ? CURRENCY_ORDER.length : index;
}

export function sortByCurrency<Summary extends HasCurrency>(summaries: Summary[]): Summary[] {
    return summaries.toSorted((first, second) => currencyRank(first.currency) - currencyRank(second.currency));
}

export function pluralize(count: number, singular: string, plural: string): string {
    return `${count} ${count === 1 ? singular : plural}`;
}
