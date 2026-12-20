import './ClaimedByMeToggle.css';

interface ClaimedByMeToggleProps {
    isActive: boolean;
    onChange: (isActive: boolean) => void;
}

function ClaimedByMeToggle({ isActive, onChange }: ClaimedByMeToggleProps) {
    return (
        <button
            type="button"
            className="claimed-by-me-toggle"
            aria-pressed={isActive}
            onClick={() => onChange(!isActive)}
        >
            Claimed by me
        </button>
    );
}

export default ClaimedByMeToggle;
