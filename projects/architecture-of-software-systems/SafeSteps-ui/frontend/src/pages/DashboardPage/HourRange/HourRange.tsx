import { FIRST_HOUR, LAST_HOUR } from '../mapFilters';
import './HourRange.css';

interface HourRangeProps {
    hourFrom: number;
    hourTo: number;
    onChange: (hourFrom: number, hourTo: number) => void;
}

const HOURS = Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_, index) => FIRST_HOUR + index);

function formatHour(hour: number): string {
    return `${String(hour).padStart(2, '0')}:00`;
}

function HourOptions() {
    return HOURS.map((hour) => (
        <option key={hour} value={hour}>{formatHour(hour)}</option>
    ));
}

function HourRange({ hourFrom, hourTo, onChange }: HourRangeProps) {
    return (
        <fieldset className="hour-range">
            <legend className="hour-range-label">Time of day</legend>
            <div className="hour-range-controls">
                <select
                    className="hour-range-select"
                    aria-label="From hour"
                    value={hourFrom}
                    onChange={(event) => onChange(Number(event.currentTarget.value), hourTo)}
                >
                    <HourOptions />
                </select>
                <span className="hour-range-separator">to</span>
                <select
                    className="hour-range-select"
                    aria-label="To hour"
                    value={hourTo}
                    onChange={(event) => onChange(hourFrom, Number(event.currentTarget.value))}
                >
                    <HourOptions />
                </select>
                {hourFrom > hourTo && <span className="hour-range-hint">through midnight</span>}
            </div>
        </fieldset>
    );
}

export default HourRange;
