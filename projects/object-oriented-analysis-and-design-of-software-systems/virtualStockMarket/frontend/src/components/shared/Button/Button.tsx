import type { ComponentPropsWithRef } from 'react';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary';

interface ButtonProps extends ComponentPropsWithRef<'button'> {
    variant?: ButtonVariant;
    isLarge?: boolean;
    isBlock?: boolean;
}

function Button({ variant = 'primary', isLarge = false, isBlock = false, type = 'button', ...buttonProps }: ButtonProps) {
    return (
        <button
            type={type}
            className="button"
            data-variant={variant}
            data-large={isLarge}
            data-block={isBlock}
            {...buttonProps}
        />
    );
}

export default Button;
