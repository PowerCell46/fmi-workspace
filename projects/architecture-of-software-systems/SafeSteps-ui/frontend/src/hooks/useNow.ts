import { useEffect, useState } from 'react';

// Re-renders the caller every interval, so values derived from the current time (such as "12 s ago") stay fresh.
export function useNow(intervalMs: number): number {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timerId = window.setInterval(
            () => setNow(Date.now()),
            intervalMs,
        );

        return () => window.clearInterval(timerId);
    }, [intervalMs]);

    return now;
}
