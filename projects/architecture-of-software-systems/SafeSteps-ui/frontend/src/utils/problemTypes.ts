import type { SelectOption } from '../components/SelectField/SelectField';
import type { FiledProblemType } from '../api/filedProblems';

export const PROBLEM_TYPE_LABELS: Record<FiledProblemType, string> = {
    SURFACE_DAMAGE: 'Surface damage',
    SLIPPERY_SURFACE: 'Slippery surface',
    FLOODED_SURFACE: 'Flooded surface',
    OBSTRUCTION: 'Obstruction',
    DRAINAGE_ISSUE: 'Drainage issue',
    DAMAGED_INFRASTRUCTURE: 'Damaged infrastructure',
    ACCESSIBILITY: 'Accessibility',
    OTHER: 'Other',
};

export const PROBLEM_TYPE_OPTIONS: SelectOption[] = Object.entries(PROBLEM_TYPE_LABELS).map(([value, label]) => ({
    value,
    label,
}));
