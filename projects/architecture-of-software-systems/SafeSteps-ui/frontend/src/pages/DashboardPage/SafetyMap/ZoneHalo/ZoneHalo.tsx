import { memo } from 'react';
import { Circle } from 'react-leaflet';
import type { Sensor } from '../../../../api/sensors';
import type { SensorLevel } from '../../sensorLevel';
import { levelColor } from '../levelColors';

const HALO_RADIUS_METERS = 500;

const HALO_FILL_OPACITY = 0.16;

interface ZoneHaloProps {
    sensor: Sensor;
    level: SensorLevel;
}

// Neighbouring halos overlap, so a stretch of bad sensors reads as one danger zone.
function ZoneHalo({ sensor, level }: ZoneHaloProps) {
    return (
        <Circle
            center={[sensor.latitude, sensor.longitude]}
            radius={HALO_RADIUS_METERS}
            interactive={false}
            pathOptions={{
                stroke: false,
                fillColor: levelColor(level),
                fillOpacity: HALO_FILL_OPACITY,
            }}
        />
    );
}

export default memo(ZoneHalo);
