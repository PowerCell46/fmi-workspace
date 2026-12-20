import type { ReactNode } from 'react';

export type IconName = 'user' | 'lock' | 'eye' | 'eye-off' | 'alert' | 'dot' | 'check' | 'arrow' | 'pin' | 'clock' | 'tag' | 'chevron' | 'camera' | 'crosshair' | 'close' | 'external';

interface IconProps {
    name: IconName;
    className?: string;
}

const STROKE = {
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
} as const;

const FILLED_SYMBOL_INK = '#06140d';

const ICON_SHAPES: Record<IconName, ReactNode> = {
    user: (
        <>
            <circle cx="12" cy="8" r="4" {...STROKE} strokeWidth="1.8" />
            <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" {...STROKE} strokeWidth="1.8" />
        </>
    ),
    lock: (
        <>
            <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" {...STROKE} strokeWidth="1.8" />
            <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...STROKE} strokeWidth="1.8" />
        </>
    ),
    eye: (
        <>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" {...STROKE} strokeWidth="1.8" />
            <circle cx="12" cy="12" r="3" {...STROKE} strokeWidth="1.8" />
        </>
    ),
    'eye-off': (
        <>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" {...STROKE} strokeWidth="1.8" />
            <circle cx="12" cy="12" r="3" {...STROKE} strokeWidth="1.8" />
            <path d="M4 4l16 16" {...STROKE} strokeWidth="1.8" />
        </>
    ),
    alert: (
        <>
            <circle cx="12" cy="12" r="10" fill="currentColor" />
            <path d="M12 7v6" stroke={FILLED_SYMBOL_INK} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="12" cy="16.8" r="1.4" fill={FILLED_SYMBOL_INK} />
        </>
    ),
    dot: <circle cx="12" cy="12" r="8" {...STROKE} strokeWidth="2" />,
    check: (
        <>
            <circle cx="12" cy="12" r="10" fill="currentColor" />
            <path d="M7.5 12.5l3 3 6-6.5" {...STROKE} stroke={FILLED_SYMBOL_INK} strokeWidth="2.4" />
        </>
    ),
    pin: (
        <>
            <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" {...STROKE} strokeWidth="1.8" />
            <circle cx="12" cy="10" r="2.4" {...STROKE} strokeWidth="1.8" />
        </>
    ),
    clock: (
        <>
            <circle cx="12" cy="12" r="9" {...STROKE} strokeWidth="1.8" />
            <path d="M12 7v5l3.5 2" {...STROKE} strokeWidth="1.8" />
        </>
    ),
    tag: (
        <>
            <path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7a1 1 0 0 1 .7.3l7.8 7.8a1 1 0 0 1 0 1.4l-7.4 7.4a1 1 0 0 1-1.4 0l-7.8-7.8a1 1 0 0 1-.3-.7Z" {...STROKE} strokeWidth="1.8" />
            <circle cx="8" cy="8" r="1.3" fill="currentColor" />
        </>
    ),
    chevron: <path d="M6 9l6 6 6-6" {...STROKE} strokeWidth="2" />,
    camera: (
        <>
            <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.4-2h6.2l1.4 2h2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5Z" {...STROKE} strokeWidth="1.8" />
            <circle cx="12" cy="13" r="3.4" {...STROKE} strokeWidth="1.8" />
        </>
    ),
    crosshair: (
        <>
            <circle cx="12" cy="12" r="6.5" {...STROKE} strokeWidth="1.8" />
            <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" {...STROKE} strokeWidth="1.8" />
        </>
    ),
    close: <path d="M6 6l12 12M18 6L6 18" {...STROKE} strokeWidth="2.2" />,
    external: (
        <>
            <path d="M14 4h6v6" {...STROKE} strokeWidth="2" />
            <path d="M20 4l-9 9" {...STROKE} strokeWidth="2" />
            <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" {...STROKE} strokeWidth="2" />
        </>
    ),
    arrow: <path d="M5 12h14M13 6l6 6-6 6" {...STROKE} strokeWidth="2.2" />,
};

function Icon({ name, className }: IconProps) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
        >
            {ICON_SHAPES[name]}
        </svg>
    );
}

export default Icon;
