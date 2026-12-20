import type { ReactNode } from 'react';
import Icon, { type IconName } from '../Icon/Icon';
import './SecondaryButton.css';

interface SecondaryButtonProps {
    children: ReactNode;
    icon?: IconName;
    isBusy?: boolean;
    onClick: () => void;
}

function SecondaryButton({ children, icon, isBusy = false, onClick }: SecondaryButtonProps) {
    return (
        <button
            className="secondary-button"
            type="button"
            disabled={isBusy}
            aria-busy={isBusy}
            onClick={onClick}
        >
            {icon && <Icon name={icon} className="secondary-button-icon" />}
            <span>{children}</span>
        </button>
    );
}

export default SecondaryButton;
