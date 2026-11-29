import type { ReactNode } from 'react';
import './Icon.css';

export type IconName = 'brand' | 'pulse' | 'close' | 'check' | 'chevron-left';

interface IconPathsProps {
    name: IconName;
}

interface IconProps {
    name: IconName;
    size?: number;
    isDrawn?: boolean;
}

const ICON_PATHS: Record<IconName, ReactNode> = {
    brand: <polyline points="3 16 8 10 12 13 17 5" />,
    pulse: <polyline points="2 8 5 8 7 3 10 13 12 8 14 8" />,
    close: <path d="M4 4 L12 12 M12 4 L4 12" />,
    check: <path d="M4 12.5 L9.5 18 L20 6" pathLength={1} />,
    'chevron-left': <polyline points="10 3 5 8 10 13" />,
};

const VIEW_BOXES: Record<IconName, string> = {
    brand: '0 0 20 20',
    pulse: '0 0 16 16',
    close: '0 0 16 16',
    check: '0 0 24 24',
    'chevron-left': '0 0 16 16',
};

function IconPaths({ name }: IconPathsProps) {
    return <>{ICON_PATHS[name]}</>;
}

// Sizes are in pixels because the design fixes icon dimensions that must not follow the root font size.
function Icon({ name, size = 16, isDrawn = false }: IconProps) {
    return (
        <svg
            className="icon"
            viewBox={VIEW_BOXES[name]}
            width={size}
            height={size}
            data-drawn={isDrawn}
            aria-hidden="true"
        >
            <IconPaths name={name} />
        </svg>
    );
}

export default Icon;
