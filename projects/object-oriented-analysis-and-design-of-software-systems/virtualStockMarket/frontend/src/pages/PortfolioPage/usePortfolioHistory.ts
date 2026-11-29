import { useEffect, useState } from 'react';
import { fetchPortfolioHistory, type PortfolioValuePoint } from '../../api/portfolio';

type HistoryStatus = 'loading' | 'ready' | 'error';

interface PortfolioHistoryState {
    points: PortfolioValuePoint[];
    status: HistoryStatus;
    retry: () => void;
}

export function usePortfolioHistory(): PortfolioHistoryState {
    const [points, setPoints] = useState<PortfolioValuePoint[]>([]);
    const [status, setStatus] = useState<HistoryStatus>('loading');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let isCancelled = false;

        fetchPortfolioHistory()
            .then((loadedPoints) => {
                if (isCancelled) {
                    return;
                }

                setPoints(loadedPoints);
                setStatus('ready');
            })
            .catch(() => {
                if (!isCancelled) {
                    setStatus('error');
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [attempt]);

    function retry() {
        setStatus('loading');
        setAttempt((currentAttempt) => currentAttempt + 1);
    }

    return { points, status, retry };
}
