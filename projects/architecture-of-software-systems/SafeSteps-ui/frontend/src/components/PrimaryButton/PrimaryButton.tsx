import type { ReactNode } from 'react';
import Icon from '../Icon/Icon';
import './PrimaryButton.css';

interface PrimaryButtonProps {
    children: ReactNode;
    type?: 'submit' | 'button';
    isBusy?: boolean;
    isBlock?: boolean;
    hasArrow?: boolean;
    onClick?: () => void;
}

function PrimaryButton({
    children,
    type = 'submit',
    isBusy = false,
    isBlock = true,
    hasArrow = true,
    onClick,
}: PrimaryButtonProps) {
    return (
        <button
            className={isBlock ? 'primary-button primary-button-block' : 'primary-button'}
            type={type}
            disabled={isBusy}
            aria-busy={isBusy}
            onClick={onClick}
        >
            <span>{children}</span>
            {hasArrow && <Icon name="arrow" className="primary-button-icon" />}
        </button>
    );
}

export default PrimaryButton;
