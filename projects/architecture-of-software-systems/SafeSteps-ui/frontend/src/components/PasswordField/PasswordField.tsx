import { useState, type ChangeEvent } from 'react';
import Icon from '../Icon/Icon';
import type { RuleCheck } from '../RuleList/ruleCheck';
import TextField from '../TextField/TextField';
import './PasswordField.css';

interface PasswordFieldProps {
    id: string;
    name: string;
    label: string;
    value: string;
    autoComplete: string;
    error?: string;
    rules?: RuleCheck[];
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

// Must match the 0.16s color/text-shadow transition in TextField.css, or the type changes while the text is still readable.
const TYPE_SWAP_MS = 160;

function PasswordField({
    id,
    name,
    label,
    value,
    autoComplete,
    error,
    rules,
    onChange,
}: PasswordFieldProps) {
    const [isRevealed, setIsRevealed] = useState(false);
    const [isBlurred, setIsBlurred] = useState(false);

    function handleToggleReveal() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReducedMotion) {
            setIsRevealed((currentlyRevealed) => !currentlyRevealed);

            return;
        }

        setIsBlurred(true);

        window.setTimeout(
            () => {
                setIsRevealed((currentlyRevealed) => !currentlyRevealed);
                setIsBlurred(false);
            },
            TYPE_SWAP_MS,
        );
    }

    return (
        <TextField
            id={id}
            name={name}
            label={label}
            icon="lock"
            type={isRevealed ? 'text' : 'password'}
            value={value}
            autoComplete={autoComplete}
            error={error}
            rules={rules}
            isBlurred={isBlurred}
            endAdornment={(
                <button
                    className="password-field-reveal"
                    type="button"
                    aria-pressed={isRevealed}
                    aria-controls={id}
                    onClick={handleToggleReveal}
                >
                    <Icon
                        name={isRevealed ? 'eye-off' : 'eye'}
                        className="password-field-reveal-icon"
                    />
                    <span className="visually-hidden">Show password</span>
                </button>
            )}
            onChange={onChange}
        />
    );
}

export default PasswordField;
