import { DISTRICT_NAMES } from '../../../api/districts';
import type { FiledProblemType } from '../../../api/filedProblems';
import { PROBLEM_TYPE_LABELS } from '../../../utils/problemTypes';
import FilterChips, { type ChipOption } from '../FilterChips/FilterChips';
import FilterDropdown from '../FilterDropdown/FilterDropdown';
import HourRange from '../HourRange/HourRange';
import { FIRST_HOUR, LAST_HOUR, hasActiveFilters, withToggled, type MapFilters } from '../mapFilters';
import './MapFilterBar.css';

interface MapFilterBarProps {
    filters: MapFilters;
    shownCount: number;
    totalCount: number;
    onChange: (filters: MapFilters) => void;
    onReset: () => void;
}

const DISTRICT_OPTIONS: ChipOption<string>[] = DISTRICT_NAMES.map((name) => ({
    value: name,
    label: name,
}));

const PROBLEM_TYPES: FiledProblemType[] = [
    'SURFACE_DAMAGE',
    'SLIPPERY_SURFACE',
    'FLOODED_SURFACE',
    'OBSTRUCTION',
    'DRAINAGE_ISSUE',
    'DAMAGED_INFRASTRUCTURE',
    'ACCESSIBILITY',
    'OTHER',
];

const PROBLEM_TYPE_OPTIONS: ChipOption<FiledProblemType>[] = PROBLEM_TYPES.map((type) => ({
    value: type,
    label: PROBLEM_TYPE_LABELS[type],
}));

function countSummary(selectedCount: number): string | null {
    return selectedCount > 0 ? String(selectedCount) : null;
}

function formatHour(hour: number): string {
    return `${String(hour).padStart(2, '0')}:00`;
}

function hourSummary(filters: MapFilters): string | null {
    if (filters.hourFrom === FIRST_HOUR && filters.hourTo === LAST_HOUR) {
        return null;
    }

    return `${formatHour(filters.hourFrom)}–${formatHour(filters.hourTo)}`;
}

function MapFilterBar({ filters, shownCount, totalCount, onChange, onReset }: MapFilterBarProps) {
    return (
        <div className="map-filter-bar" role="group" aria-label="Problem filters">
            <FilterDropdown label="District" summary={countSummary(filters.districts.length)}>
                <FilterChips
                    label="District"
                    options={DISTRICT_OPTIONS}
                    selectedValues={filters.districts}
                    onToggle={(district) => onChange({ ...filters, districts: withToggled(filters.districts, district) })}
                />
            </FilterDropdown>
            <FilterDropdown label="Problem type" summary={countSummary(filters.problemTypes.length)}>
                <FilterChips
                    label="Problem type"
                    options={PROBLEM_TYPE_OPTIONS}
                    selectedValues={filters.problemTypes}
                    onToggle={(type) => onChange({ ...filters, problemTypes: withToggled(filters.problemTypes, type) })}
                />
            </FilterDropdown>
            <FilterDropdown label="Time of day" summary={hourSummary(filters)}>
                <HourRange
                    hourFrom={filters.hourFrom}
                    hourTo={filters.hourTo}
                    onChange={(hourFrom, hourTo) => onChange({ ...filters, hourFrom, hourTo })}
                />
            </FilterDropdown>
            {hasActiveFilters(filters) && (
                <>
                    <span className="map-filter-bar-count" aria-live="polite">
                        {shownCount} of {totalCount} problems shown
                    </span>
                    <button type="button" className="map-filter-bar-reset" onClick={onReset}>
                        Reset
                    </button>
                </>
            )}
        </div>
    );
}

export default MapFilterBar;
