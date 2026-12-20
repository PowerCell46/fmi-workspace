import type { SeverityLevel } from '../../api/incidents';

export type SeverityFilterOption = SeverityLevel | 'ALL';

// Most urgent first: it is also the order incidents are sorted in.
export const SEVERITY_LEVELS: SeverityLevel[] = ['EXTRA_HIGH', 'HIGH', 'MEDIUM', 'LOW'];

export const SEVERITY_FILTER_OPTIONS: SeverityFilterOption[] = ['ALL', ...SEVERITY_LEVELS];

export const SEVERITY_LABELS: Record<SeverityLevel, string> = {
    EXTRA_HIGH: 'Extra high',
    HIGH: 'High',
    MEDIUM: 'Medium',
    LOW: 'Low',
};

export const SEVERITY_FILTER_LABELS: Record<SeverityFilterOption, string> = {
    ALL: 'All',
    ...SEVERITY_LABELS,
};

export function matchesSeverityFilter(severityLevel: SeverityLevel, filter: SeverityFilterOption): boolean {
    return filter === 'ALL' || severityLevel === filter;
}
