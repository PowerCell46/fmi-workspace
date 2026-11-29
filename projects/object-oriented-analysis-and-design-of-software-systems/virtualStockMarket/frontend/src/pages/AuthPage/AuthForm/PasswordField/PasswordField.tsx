import { useState, type InputHTMLAttributes } from 'react';
import TextField from '../TextField/TextField';
import './PasswordField.css';

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> {
    label: string;
    error?: string;
}

function PasswordField({ label, error, ...inputProps }: PasswordFieldProps) {
    const [isPasswordShown, setIsPasswordShown] = useState(false);

    return (
        <TextField
            label={label}
            error={error}
            type={isPasswordShown ? 'text' : 'password'}
            trailing={
                <button
                    type="button"
                    className="password-field-toggle"
                    aria-pressed={isPasswordShown}
                    onClick={() => setIsPasswordShown((isShown) => !isShown)}
                >
                    {isPasswordShown ? 'Hide' : 'Show'}
                </button>
            }
            {...inputProps}
        />
    );
}

export default PasswordField;
