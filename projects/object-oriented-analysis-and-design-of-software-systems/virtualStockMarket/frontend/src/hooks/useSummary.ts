import { useEffect, useState } from 'react';

type SummaryStatus = 'loading' | 'ready' | 'error';

export interface SummaryState<Summary> {
    summaries: Summary[];
    status: SummaryStatus;
}

export function useSummary<Summary>(fetchSummary: () => Promise<Summary[]>): SummaryState<Summary> {
    const [summaries, setSummaries] = useState<Summary[]>([]);
    const [status, setStatus] = useState<SummaryStatus>('loading');

    useEffect(() => {
        let isCancelled = false;

        fetchSummary()
            .then((loadedSummaries) => {
                if (isCancelled) {
                    return;
                }

                setSummaries(loadedSummaries);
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
    }, [fetchSummary]);

    return { summaries, status };
}
