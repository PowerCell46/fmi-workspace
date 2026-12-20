import './LayerToggle.css';

interface LayerToggleProps {
    label: string;
    isChecked: boolean;
    onChange: (isChecked: boolean) => void;
}

function LayerToggle({ label, isChecked, onChange }: LayerToggleProps) {
    return (
        <label className="layer-toggle">
            <input
                type="checkbox"
                className="layer-toggle-input"
                checked={isChecked}
                onChange={(event) => onChange(event.currentTarget.checked)}
            />
            {label}
        </label>
    );
}

export default LayerToggle;
