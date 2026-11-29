import type { PortfolioValuePoint } from '../../../api/portfolio';
import type { RangeOption } from '../portfolioMath';
import ChartBody, { type ChartStatus } from './ChartBody/ChartBody';
import RangeButtons from './RangeButtons/RangeButtons';
import './ValueChartCard.css';

interface ValueChartCardProps {
    points: PortfolioValuePoint[];
    status: ChartStatus;
    liveTotal: number | null;
    range: RangeOption;
    onRangeChange: (range: RangeOption) => void;
    onRetry: () => void;
}

function ValueChartCard({ points, status, liveTotal, range, onRangeChange, onRetry }: ValueChartCardProps) {
    return (
        <section
            className="value-chart-card"
            aria-label="Portfolio value over time"
        >
            <div className="value-chart-card-bar">
                <ul className="value-chart-card-legend">
                    <li className="value-chart-card-legend-item">
                        <span className="value-chart-card-swatch" data-kind="value" />
                        Portfolio value
                    </li>
                    <li className="value-chart-card-legend-item">
                        <span className="value-chart-card-swatch" data-kind="deposited" />
                        Deposited
                    </li>
                </ul>
                <RangeButtons selectedKey={range.key} onSelect={onRangeChange} />
            </div>
            <ChartBody
                points={points}
                status={status}
                liveTotal={liveTotal}
                onRetry={onRetry}
            />
        </section>
    );
}

export default ValueChartCard;
