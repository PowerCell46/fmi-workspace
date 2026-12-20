import type { FiledProblemType } from '../../api/filedProblems';
import type { Incident } from '../../api/incidents';

export const FIRST_HOUR = 0;

export const LAST_HOUR = 23;

// An empty district or type list means "all of them".
export interface MapFilters {
    districts: string[];
    problemTypes: FiledProblemType[];
    hourFrom: number;
    hourTo: number;
}

export const DEFAULT_MAP_FILTERS: MapFilters = {
    districts: [],
    problemTypes: [],
    hourFrom: FIRST_HOUR,
    hourTo: LAST_HOUR,
};

// Both ends are inclusive, and a range such as 22 to 6 runs through midnight.
function isHourInRange(hour: number, hourFrom: number, hourTo: number): boolean {
    if (hourFrom <= hourTo) {
        return hour >= hourFrom && hour <= hourTo;
    }

    return hour >= hourFrom || hour <= hourTo;
}

export function matchesFilters(incident: Incident, filters: MapFilters): boolean {
    const isDistrictMatch = filters.districts.length === 0 || filters.districts.includes(incident.district);
    const isTypeMatch = filters.problemTypes.length === 0 || filters.problemTypes.includes(incident.problemType);
    const isHourMatch = isHourInRange(incident.observedAt.getHours(), filters.hourFrom, filters.hourTo);

    return isDistrictMatch && isTypeMatch && isHourMatch;
}

export function hasActiveFilters(filters: MapFilters): boolean {
    return filters.districts.length > 0
        || filters.problemTypes.length > 0
        || filters.hourFrom !== FIRST_HOUR
        || filters.hourTo !== LAST_HOUR;
}

export function withToggled<Value>(values: Value[], toggledValue: Value): Value[] {
    if (values.includes(toggledValue)) {
        return values.filter((value) => value !== toggledValue);
    }

    return [...values, toggledValue];
}
