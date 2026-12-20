import './FilterChips.css';

export interface ChipOption<Value extends string> {
    value: Value;
    label: string;
}

interface FilterChipsProps<Value extends string> {
    label: string;
    options: ChipOption<Value>[];
    selectedValues: Value[];
    onToggle: (value: Value) => void;
}

function FilterChips<Value extends string>({ label, options, selectedValues, onToggle }: FilterChipsProps<Value>) {
    return (
        <fieldset className="filter-chips">
            <legend className="filter-chips-label">{label}</legend>
            <div className="filter-chips-list">
                {options.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        className="filter-chip"
                        data-selected={selectedValues.includes(option.value)}
                        aria-pressed={selectedValues.includes(option.value)}
                        onClick={() => onToggle(option.value)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </fieldset>
    );
}

export default FilterChips;
