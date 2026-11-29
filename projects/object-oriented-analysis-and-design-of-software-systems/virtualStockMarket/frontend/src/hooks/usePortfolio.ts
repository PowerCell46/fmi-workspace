import { useEffect, useState } from 'react';
import { fetchPortfolio, type PortfolioSnapshot } from '../api/portfolio';

type PortfolioStatus = 'loading' | 'ready' | 'error';

interface PortfolioState {
    portfolio: PortfolioSnapshot | null;
    status: PortfolioStatus;
}

export function usePortfolio(): PortfolioState {
    const [portfolio, setPortfolio] = useState<PortfolioSnapshot | null>(null);
    const [status, setStatus] = useState<PortfolioStatus>('loading');

    useEffect(() => {
        let isCancelled = false;

        fetchPortfolio()
            .then((snapshot) => {
                if (isCancelled) {
                    return;
                }

                setPortfolio(snapshot);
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
    }, []);

    return { portfolio, status };
}
