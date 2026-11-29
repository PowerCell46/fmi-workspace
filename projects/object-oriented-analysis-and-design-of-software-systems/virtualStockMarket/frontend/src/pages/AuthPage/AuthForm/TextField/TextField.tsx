import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import './TextField.css';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
    label: string;
    error?: string;
    hint?: string;
    trailing?: ReactNode;
}

function TextField({ label, error, hint, trailing, ...inputProps }: TextFieldProps) {
    const inputId = useId();
    const messageId = `${inputId}-message`;
    const message = error ?? hint;

    return (
        <div className="text-field">
            <label
                className="text-field-label"
                htmlFor={inputId}
            >
                {label}
            </label>
            <div className="text-field-control">
                <input
                    id={inputId}
                    className="text-field-input"
                    data-invalid={error !== undefined}
                    data-has-trailing={trailing !== undefined}
                    aria-invalid={error !== undefined}
                    aria-describedby={message ? messageId : undefined}
                    {...inputProps}
                />
                {trailing}
            </div>
            {message && (
                <p
                    id={messageId}
                    className="text-field-message"
                    data-invalid={error !== undefined}
                >
                    {message}
                </p>
            )}
        </div>
    );
}

export default TextField;
