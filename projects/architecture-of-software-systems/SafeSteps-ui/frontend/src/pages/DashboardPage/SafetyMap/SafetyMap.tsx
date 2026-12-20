import { latLngBounds, type LatLngTuple, type PointTuple } from 'leaflet';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP_TILES_URL } from '../../../api/endpoints';
import type { Incident } from '../../../api/incidents';
import type { Sensor } from '../../../api/sensors';
import { sensorLevel } from '../sensorLevel';
import IncidentMarker from './IncidentMarker/IncidentMarker';
import SensorMarker from './SensorMarker/SensorMarker';
import ZoneHalo from './ZoneHalo/ZoneHalo';
import './SafetyMap.css';

const SOFIA_CENTER: LatLngTuple = [42.6977, 23.3219];

const DEFAULT_ZOOM = 12;

// Fractional zoom lets the city fill the screen instead of stopping at the nearest whole zoom level.
const ZOOM_SNAP = 0.25;

const FIT_PADDING: PointTuple = [40, 40];

interface SafetyMapProps {
    sensors: Sensor[];
    incidents: Incident[];
    now: number;
    areSensorsVisible: boolean;
    areIncidentsVisible: boolean;
    hasOperatorAccess: boolean;
}

function SafetyMap({ sensors, incidents, now, areSensorsVisible, areIncidentsVisible, hasOperatorAccess }: SafetyMapProps) {
    const sensorsWithLevel = sensors.map((sensor) => ({
        sensor,
        level: sensorLevel(sensor, now),
    }));

    const positions: LatLngTuple[] = [
        ...sensors.map((sensor): LatLngTuple => [sensor.latitude, sensor.longitude]),
        ...incidents.map((incident): LatLngTuple => [incident.latitude, incident.longitude]),
    ];

    // Only the first render picks the view, so a live update never moves the map under the user's hands.
    const initialView = positions.length > 1
        ? { bounds: latLngBounds(positions), boundsOptions: { padding: FIT_PADDING } }
        : { center: SOFIA_CENTER, zoom: DEFAULT_ZOOM };

    return (
        <MapContainer
            className="safety-map"
            preferCanvas
            zoomSnap={ZOOM_SNAP}
            zoomControl={false}
            {...initialView}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url={MAP_TILES_URL}
            />
            {areSensorsVisible && sensorsWithLevel
                .filter(({ level }) => level === 'WARNING' || level === 'DANGER')
                .map(({ sensor, level }) => (
                    <ZoneHalo
                        key={sensor.id}
                        sensor={sensor}
                        level={level}
                    />
                ))}
            {areSensorsVisible && sensorsWithLevel.map(({ sensor, level }) => (
                <SensorMarker
                    key={sensor.id}
                    sensor={sensor}
                    level={level}
                    now={now}
                />
            ))}
            {areIncidentsVisible && incidents.map((incident) => (
                <IncidentMarker
                    key={incident.id}
                    incident={incident}
                    hasOperatorAccess={hasOperatorAccess}
                />
            ))}
        </MapContainer>
    );
}

export default SafetyMap;
