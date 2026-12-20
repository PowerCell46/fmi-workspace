import type { Sensor } from '../../api/sensors';

export type SensorLevel = 'SAFE' | 'WARNING' | 'DANGER' | 'OFFLINE';

// About four missed reports, as a sensor reports every 30 seconds.
export const OFFLINE_AFTER_MS = 120_000;

const DANGER_SLIPPERNESS = 0.7;

const WARNING_SLIPPERNESS = 0.4;

const ICY_MAX_TEMPERATURE = 0;

const ICY_MIN_HUMIDITY = 80;

export const SENSOR_LEVEL_LABELS: Record<SensorLevel, string> = {
    SAFE: 'Safe',
    WARNING: 'Warning',
    DANGER: 'Danger',
    OFFLINE: 'Offline',
};

export function isOffline(sensor: Sensor, now: number): boolean {
    return !sensor.latestReport || now - sensor.latestReport.reportedAt.getTime() > OFFLINE_AFTER_MS;
}

export function sensorLevel(sensor: Sensor, now: number): SensorLevel {
    if (!sensor.latestReport || isOffline(sensor, now)) {
        return 'OFFLINE';
    }

    const { slippernessDegree, surfaceTemperature, humidity } = sensor.latestReport;

    if (slippernessDegree >= DANGER_SLIPPERNESS) {
        return 'DANGER';
    }

    const isIcy = surfaceTemperature <= ICY_MAX_TEMPERATURE && humidity >= ICY_MIN_HUMIDITY;

    return slippernessDegree >= WARNING_SLIPPERNESS || isIcy ? 'WARNING' : 'SAFE';
}

export const SENSOR_LEVELS: SensorLevel[] = ['SAFE', 'WARNING', 'DANGER', 'OFFLINE'];

export function countSensorsByLevel(sensors: Sensor[], now: number): Record<SensorLevel, number> {
    const counts: Record<SensorLevel, number> = {
        SAFE: 0,
        WARNING: 0,
        DANGER: 0,
        OFFLINE: 0,
    };

    for (const sensor of sensors) {
        counts[sensorLevel(sensor, now)] += 1;
    }

    return counts;
}
