import { useEffect, useState } from 'react';

const COUNT_UP_DURATION_MS = 1300;

function easeOutQuart(progress: number): number {
    return 1 - (1 - progress) ** 4;
}

function prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useCountUp(target: number, isActive: boolean): number {
    const [value, setValue] = useState(0);

    useEffect(() => {
        if (!isActive) {
            return;
        }

        if (prefersReducedMotion()) {
            setValue(target);

            return;
        }

        const startedAt = performance.now();
        let frameId = 0;

        function step(now: number) {
            const progress = Math.min((now - startedAt) / COUNT_UP_DURATION_MS, 1);

            setValue(target * easeOutQuart(progress));

            if (progress < 1) {
                frameId = window.requestAnimationFrame(step);
            }
        }

        setValue(0);
        frameId = window.requestAnimationFrame(step);

        return () => {
            window.cancelAnimationFrame(frameId);
        };
    }, [isActive, target]);

    return value;
}
