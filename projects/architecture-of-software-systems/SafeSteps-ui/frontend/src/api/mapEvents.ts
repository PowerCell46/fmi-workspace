import type { Incident } from './incidents';
import { MOCK_SENSORS } from './mockSensors';
import type { Sensor, SensorReport } from './sensors';

const MOCK_TICK_MS = 1000;

// Well under the 2 minute offline threshold, so a working sensor never turns gray by itself.
const MOCK_REPORT_PERIOD_TICKS = 60;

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

function mockSensorReportedEvent(sensor: Sensor): SensorReportedEvent | null {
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

const SENSORS_PER_TICK = Math.ceil(REPORTING_SENSORS.length / MOCK_REPORT_PERIOD_TICKS);

// Emits mock sensor reports until the server's WebSocket events are wired in. Returns the function that stops it.
export function subscribeToMapEvents(listener: MapEventListener): () => void {
    let nextSensorIndex = 0;

    const timerId = window.setInterval(() => {
        for (let reported = 0; reported < SENSORS_PER_TICK; reported++) {
            const event = mockSensorReportedEvent(REPORTING_SENSORS[nextSensorIndex]);

            nextSensorIndex = (nextSensorIndex + 1) % REPORTING_SENSORS.length;

            if (event) {
                listener(event);
            }
        }
    }, MOCK_TICK_MS);

    return () => window.clearInterval(timerId);
}
