import type { PortfolioValuePoint } from '../../../../api/portfolio';
import ValueChart from '../ValueChart/ValueChart';
import './ChartBody.css';

export type ChartStatus = 'loading' | 'ready' | 'error';

interface ChartBodyProps {
    points: PortfolioValuePoint[];
    status: ChartStatus;
    liveTotal: number | null;
    onRetry: () => void;
}

function ChartBody({ points, status, liveTotal, onRetry }: ChartBodyProps) {
    if (status === 'error') {
        return (
            <p className="chart-body-message">
                Couldn’t load your history.{' '}
                <button
                    type="button"
                    className="chart-body-retry"
                    onClick={onRetry}
                >
                    Try again
                </button>
            </p>
        );
    }

    if (status === 'loading') {
        return <div className="chart-body-placeholder" />;
    }

    return <ValueChart points={points} liveTotal={liveTotal} />;
}

export default ChartBody;
