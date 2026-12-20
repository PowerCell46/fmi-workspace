import type { Sensor } from './sensors';

const MS_PER_SECOND = 1000;

const GRID_ROWS = 24;

const GRID_COLUMNS = 36;

const SOUTH_LATITUDE = 42.62;

const NORTH_LATITUDE = 42.77;

const WEST_LONGITUDE = 23.17;

const EAST_LONGITUDE = 23.47;

const OFFLINE_SHARE = 0.03;

const MAX_REPORT_AGE_SECONDS = 60;

const OFFLINE_REPORT_AGE_SECONDS = 600;

// Patches of the city where the surface is bad, so the grid shows danger zones and not random noise.
const HOTSPOTS = [
    { latitude: 42.6985, longitude: 23.3235, radius: 0.03 },
    { latitude: 42.7102, longitude: 23.3402, radius: 0.024 },
    { latitude: 42.666, longitude: 23.347, radius: 0.022 },
    { latitude: 42.7300, longitude: 23.2800, radius: 0.02 },
    { latitude: 42.6500, longitude: 23.2600, radius: 0.018 },
    { latitude: 42.7500, longitude: 23.3900, radius: 0.016 },
];

// A small seeded generator, so the mock city looks the same on every reload.
function createRandom(seed: number): () => number {
    let state = seed;

    return () => {
        state = (state + 0x6d2b79f5) | 0;

        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);

        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
}

function clamp(value: number, minimum: number, maximum: number): number {
    return Math.min(maximum, Math.max(minimum, value));
}

function hotspotIntensity(latitude: number, longitude: number): number {
    return Math.max(...HOTSPOTS.map((hotspot) => {
        const distance = Math.hypot(latitude - hotspot.latitude, longitude - hotspot.longitude);

        return Math.exp(-((distance / hotspot.radius) ** 2));
    }));
}

function buildSensor(row: number, column: number, random: () => number): Sensor {
    const latitude = SOUTH_LATITUDE + ((row + 0.5) / GRID_ROWS) * (NORTH_LATITUDE - SOUTH_LATITUDE);
    const longitude = WEST_LONGITUDE + ((column + 0.5) / GRID_COLUMNS) * (EAST_LONGITUDE - WEST_LONGITUDE);
    const intensity = hotspotIntensity(latitude, longitude);
    const isOffline = random() < OFFLINE_SHARE;
    const reportAgeSeconds = isOffline ? OFFLINE_REPORT_AGE_SECONDS : random() * MAX_REPORT_AGE_SECONDS;

    return {
        id: `sensor-${row}-${column}`,
        latitude,
        longitude,
        latestReport: {
            reportedAt: new Date(Date.now() - reportAgeSeconds * MS_PER_SECOND),
            surfaceTemperature: 12 - 15 * intensity + (random() - 0.5) * 4,
            humidity: clamp(45 + 50 * intensity + (random() - 0.5) * 16, 0, 100),
            slippernessDegree: clamp(0.05 + 0.9 * intensity + (random() - 0.5) * 0.18, 0, 1),
        },
    };
}

function buildSensorGrid(): Sensor[] {
    const random = createRandom(20261220);
    const sensors: Sensor[] = [];

    for (let row = 0; row < GRID_ROWS; row++) {
        for (let column = 0; column < GRID_COLUMNS; column++) {
            sensors.push(buildSensor(row, column, random));
        }
    }

    return sensors;
}

export const MOCK_SENSORS: Sensor[] = buildSensorGrid();
