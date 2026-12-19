import type { ReactNode } from 'react';

export type IconName = 'user' | 'lock' | 'eye' | 'eye-off' | 'alert' | 'dot' | 'check' | 'arrow';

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
