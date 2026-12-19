import { useLayoutEffect, useState, type RefObject } from 'react';

export function useObservedHeight(elementRef: RefObject<HTMLElement | null>): number | undefined {
    const [height, setHeight] = useState<number>();

    useLayoutEffect(() => {
        const element = elementRef.current;

        if (!element) {
            return;
        }

        const observer = new ResizeObserver(() => setHeight(element.offsetHeight));

        setHeight(element.offsetHeight);
        observer.observe(element);

        return () => observer.disconnect();
    }, [elementRef]);

    return height;
}
