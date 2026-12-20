import type { ChangeEvent } from 'react';
import Icon, { type IconName } from '../Icon/Icon';
// Shares the text field's look, so the dropdown matches the inputs around it.
import '../TextField/TextField.css';
import './SelectField.css';

export interface SelectOption {
    value: string;
    label: string;
}

interface SelectFieldProps {
    id: string;
    name: string;
    label: string;
    icon: IconName;
    value: string;
    placeholder: string;
    options: SelectOption[];
    error?: string;
    onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
}

function SelectField({
    id,
    name,
    label,
    icon,
    value,
    placeholder,
    options,
    error,
    onChange,
}: SelectFieldProps) {
    const errorId = `${id}-error`;

    return (
        <div className="text-field">
            <select
                className="text-field-input text-field-input-with-adornment select-field-input"
                id={id}
                name={name}
                value={value}
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={error ? errorId : undefined}
                onChange={onChange}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
            <label className="text-field-label text-field-label-raised" htmlFor={id}>{label}</label>
            <Icon name={icon} className="text-field-icon" />
            <Icon name="chevron" className="select-field-chevron" />
            {error && (
                <p className="text-field-error" id={errorId}>
                    <Icon name="alert" className="text-field-error-icon" />
                    <span>{error}</span>
                </p>
            )}
        </div>
    );
}

export default SelectField;
