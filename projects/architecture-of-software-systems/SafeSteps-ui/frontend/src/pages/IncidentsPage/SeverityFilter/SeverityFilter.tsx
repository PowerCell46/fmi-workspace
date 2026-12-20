import { SEVERITY_FILTER_LABELS, SEVERITY_FILTER_OPTIONS, type SeverityFilterOption } from '../severity';
import './SeverityFilter.css';

interface SeverityFilterProps {
    activeOption: SeverityFilterOption;
    onChange: (option: SeverityFilterOption) => void;
}

function SeverityFilter({ activeOption, onChange }: SeverityFilterProps) {
    return (
        <div className="severity-filter" role="group" aria-label="Filter by severity">
            <span className="severity-filter-label">Severity</span>
            {SEVERITY_FILTER_OPTIONS.map((option) => (
                <button
                    key={option}
                    type="button"
                    className="severity-filter-chip"
                    data-severity={option === 'ALL' ? undefined : option}
                    aria-pressed={option === activeOption}
                    onClick={() => onChange(option)}
                >
                    {option !== 'ALL' && <span className="severity-filter-dot" aria-hidden="true" />}
                    {SEVERITY_FILTER_LABELS[option]}
                </button>
            ))}
        </div>
    );
}

export default SeverityFilter;
