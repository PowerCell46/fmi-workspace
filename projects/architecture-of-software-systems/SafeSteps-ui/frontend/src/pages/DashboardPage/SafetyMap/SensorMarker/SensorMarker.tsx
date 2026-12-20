import { memo } from 'react';
import { CircleMarker } from 'react-leaflet';
import type { Sensor } from '../../../../api/sensors';
import { formatReportAge } from '../../../../utils/dateTime';
import { SENSOR_LEVEL_LABELS, type SensorLevel } from '../../sensorLevel';
import MapPopup from '../MapPopup/MapPopup';
import { levelColor } from '../levelColors';
import './SensorMarker.css';

const SLIPPERNESS_DECIMALS = 2;

// Safe sensors stay small and faint so the danger zones are what the eye lands on.
const DOT_RADIUS_PX: Record<SensorLevel, number> = {
    SAFE: 4,
    WARNING: 6,
    DANGER: 8,
    OFFLINE: 4,
};

const DOT_FILL_OPACITY: Record<SensorLevel, number> = {
    SAFE: 0.45,
    WARNING: 0.85,
    DANGER: 0.95,
    OFFLINE: 0.2,
};

interface SensorMarkerProps {
    sensor: Sensor;
    level: SensorLevel;
    now: number;
}

function SensorMarker({ sensor, level, now }: SensorMarkerProps) {
    const { latestReport } = sensor;
    const color = levelColor(level);

    return (
        <CircleMarker
            center={[sensor.latitude, sensor.longitude]}
            radius={DOT_RADIUS_PX[level]}
            pathOptions={{
                color,
                weight: 1.5,
                fillColor: color,
                fillOpacity: DOT_FILL_OPACITY[level],
            }}
        >
            <MapPopup>
                <article className="sensor-marker-popup">
                    <h2 className="sensor-marker-title">Sensor</h2>
                    <p className="sensor-marker-level" data-level={level}>{SENSOR_LEVEL_LABELS[level]}</p>
                    {latestReport ? (
                        <>
                            <dl className="sensor-marker-readings">
                                <dt>Surface temperature</dt>
                                <dd>{latestReport.surfaceTemperature.toFixed(1)} °C</dd>
                                <dt>Humidity</dt>
                                <dd>{Math.round(latestReport.humidity)} %</dd>
                                <dt>Slipperiness</dt>
                                <dd>{latestReport.slippernessDegree.toFixed(SLIPPERNESS_DECIMALS)}</dd>
                            </dl>
                            <p className="sensor-marker-age">
                                {level === 'OFFLINE' ? 'Last report ' : 'Reported '}
                                {formatReportAge(latestReport.reportedAt, now)}
                            </p>
                        </>
                    ) : (
                        <p className="sensor-marker-age">This sensor has not reported yet.</p>
                    )}
                </article>
            </MapPopup>
        </CircleMarker>
    );
}

// There are hundreds of sensors and reports arrive constantly, so only the sensor that changed is redrawn.
export default memo(SensorMarker);
