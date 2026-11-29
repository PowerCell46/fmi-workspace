import { RANGE_OPTIONS, type RangeOption } from '../../portfolioMath';
import './RangeButtons.css';

interface RangeButtonsProps {
    selectedKey: string;
    onSelect: (range: RangeOption) => void;
}

function RangeButtons({ selectedKey, onSelect }: RangeButtonsProps) {
    return (
        <div
            className="range-buttons"
            role="group"
            aria-label="Chart range"
        >
            {RANGE_OPTIONS.map((range) => (
                <button
                    key={range.key}
                    type="button"
                    className="range-buttons-button"
                    aria-pressed={range.key === selectedKey}
                    onClick={() => onSelect(range)}
                >
                    {range.key}
                </button>
            ))}
        </div>
    );
}

export default RangeButtons;
