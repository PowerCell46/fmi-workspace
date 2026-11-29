import type { ButtonHTMLAttributes } from 'react';
import './TextLinkButton.css';

function TextLinkButton({ type = 'button', ...buttonProps }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            type={type}
            className="text-link-button"
            {...buttonProps}
        />
    );
}

export default TextLinkButton;
