import type { SensorLevel } from '../sensorLevel';

const LEVEL_COLOR_VARIABLES: Record<SensorLevel, string> = {
    SAFE: '--level-safe',
    WARNING: '--level-warning',
    DANGER: '--level-danger',
    OFFLINE: '--level-offline',
};

let cachedColors: Record<SensorLevel, string> | null = null;

function readColors(): Record<SensorLevel, string> {
    const styles = getComputedStyle(document.documentElement);

    return {
        SAFE: styles.getPropertyValue(LEVEL_COLOR_VARIABLES.SAFE).trim(),
        WARNING: styles.getPropertyValue(LEVEL_COLOR_VARIABLES.WARNING).trim(),
        DANGER: styles.getPropertyValue(LEVEL_COLOR_VARIABLES.DANGER).trim(),
        OFFLINE: styles.getPropertyValue(LEVEL_COLOR_VARIABLES.OFFLINE).trim(),
    };
}

// The map draws sensors on a canvas, which cannot read CSS variables, so the tokens are read once here.
export function levelColor(level: SensorLevel): string {
    cachedColors ??= readColors();

    return cachedColors[level];
}
