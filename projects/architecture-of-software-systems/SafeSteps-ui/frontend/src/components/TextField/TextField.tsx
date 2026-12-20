import type { ChangeEvent, ReactNode } from 'react';
import Icon, { type IconName } from '../Icon/Icon';
import RuleList from '../RuleList/RuleList';
import { areAllRulesMet, type RuleCheck } from '../RuleList/ruleCheck';
import './TextField.css';

interface TextFieldProps {
    id: string;
    name: string;
    label: string;
    icon: IconName;
    value: string;
    autoComplete: string;
    type?: 'text' | 'password' | 'datetime-local';
    inputMode?: 'decimal';
    error?: string;
    rules?: RuleCheck[];
    isBlurred?: boolean;
    endAdornment?: ReactNode;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

function buildInputClassName(hasEndAdornment: boolean, isBlurred: boolean): string {
    const classNames = ['text-field-input'];

    if (hasEndAdornment) {
        classNames.push('text-field-input-with-adornment');
    }

    if (isBlurred) {
        classNames.push('text-field-input-blurred');
    }

    return classNames.join(' ');
}

function TextField({
    id,
    name,
    label,
    icon,
    value,
    autoComplete,
    type = 'text',
    inputMode,
    error,
    rules,
    isBlurred = false,
    endAdornment,
    onChange,
}: TextFieldProps) {
    const rulesId = `${id}-rules`;
    const errorId = `${id}-error`;
    const isValid = rules !== undefined && areAllRulesMet(rules, value);
    const describedBy = [rules && rulesId, error && errorId]
        .filter(Boolean)
        .join(' ');

    return (
        <div className="text-field">
            <input
                className={buildInputClassName(endAdornment !== undefined, isBlurred)}
                id={id}
                name={name}
                type={type}
                inputMode={inputMode}
                value={value}
                placeholder=" "
                autoComplete={autoComplete}
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={describedBy || undefined}
                onChange={onChange}
            />
            <label
                className={type === 'datetime-local' ? 'text-field-label text-field-label-raised' : 'text-field-label'}
                htmlFor={id}
            >
                {label}
            </label>
            <Icon name={icon} className="text-field-icon" />
            {isValid && (
                <Icon
                    name="check"
                    className={endAdornment ? 'text-field-valid text-field-valid-shifted' : 'text-field-valid'}
                />
            )}
            {endAdornment}
            {rules && <RuleList id={rulesId} rules={rules} value={value} />}
            {error && (
                <p className="text-field-error" id={errorId}>
                    <Icon name="alert" className="text-field-error-icon" />
                    <span>{error}</span>
                </p>
            )}
        </div>
    );
}

export default TextField;
