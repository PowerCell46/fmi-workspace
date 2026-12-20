import { MOCK_SENSORS } from './mockSensors';

export interface SensorReport {
    reportedAt: Date;
    surfaceTemperature: number;
    humidity: number;
    slippernessDegree: number;
}

export interface Sensor {
    id: string;
    latitude: number;
    longitude: number;
    latestReport: SensorReport | null;
}

// Returns mock data until the server has an endpoint that lists sensors with their latest report.
export function fetchSensors(): Promise<Sensor[]> {
    return Promise.resolve(MOCK_SENSORS);
}
