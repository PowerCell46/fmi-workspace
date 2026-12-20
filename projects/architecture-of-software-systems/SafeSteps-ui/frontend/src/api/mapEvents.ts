import type { Incident } from './incidents';
import { MOCK_SENSORS } from './mockSensors';
import type { SensorReport } from './sensors';

const MOCK_REPORT_INTERVAL_MS = 400;

const MOCK_OFFLINE_AGE_MS = 120_000;

const SLIPPERNESS_DRIFT = 0.06;

export interface SensorReportedEvent {
    type: 'SENSOR_REPORTED';
    sensorId: string;
    report: SensorReport;
}

export interface IncidentChangedEvent {
    type: 'INCIDENT_CHANGED';
    incident: Incident;
}

export type MapEvent = SensorReportedEvent | IncidentChangedEvent;

export type MapEventListener = (event: MapEvent) => void;

// The sensors that were still reporting when the mock city was built; an offline one stays silent.
const REPORTING_SENSORS = MOCK_SENSORS.filter((sensor) => (
    sensor.latestReport && Date.now() - sensor.latestReport.reportedAt.getTime() < MOCK_OFFLINE_AGE_MS
));

function drift(value: number, amount: number): number {
    return value + (Math.random() - 0.5) * amount;
}

function mockSensorReportedEvent(): SensorReportedEvent | null {
    const sensor = REPORTING_SENSORS[Math.floor(Math.random() * REPORTING_SENSORS.length)];

    if (!sensor.latestReport) {
        return null;
    }

    return {
        type: 'SENSOR_REPORTED',
        sensorId: sensor.id,
        report: {
            reportedAt: new Date(),
            surfaceTemperature: drift(sensor.latestReport.surfaceTemperature, 2),
            humidity: drift(sensor.latestReport.humidity, 6),
            slippernessDegree: Math.min(1, Math.max(0, drift(sensor.latestReport.slippernessDegree, SLIPPERNESS_DRIFT))),
        },
    };
}

// Emits mock sensor reports until the server's WebSocket events are wired in. Returns the function that stops it.
export function subscribeToMapEvents(listener: MapEventListener): () => void {
    const timerId = window.setInterval(() => {
        const event = mockSensorReportedEvent();

        if (event) {
            listener(event);
        }
    }, MOCK_REPORT_INTERVAL_MS);

    return () => window.clearInterval(timerId);
}
