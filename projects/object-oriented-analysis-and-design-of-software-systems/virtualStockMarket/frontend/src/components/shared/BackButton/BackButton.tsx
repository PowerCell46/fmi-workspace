import Icon from '../Icon/Icon';
import './BackButton.css';

interface BackButtonProps {
    label: string;
    onClick: () => void;
}

function BackButton({ label, onClick }: BackButtonProps) {
    return (
        <button
            type="button"
            className="back-button"
            onClick={onClick}
        >
            <Icon name="chevron-left" />
            {label}
        </button>
    );
}

export default BackButton;
