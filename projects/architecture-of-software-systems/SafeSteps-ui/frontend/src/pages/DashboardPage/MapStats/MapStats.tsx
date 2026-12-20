import { SENSOR_LEVEL_LABELS, type SensorLevel } from '../sensorLevel';
import FloatingPanel from '../FloatingPanel/FloatingPanel';
import './MapStats.css';

interface MapStatsProps {
    sensorCounts: Record<SensorLevel, number>;
    openIncidentCount: number;
}

function MapStats({ sensorCounts, openIncidentCount }: MapStatsProps) {
    return (
        <FloatingPanel label="Summary">
            <dl className="map-stats">
                <div className="map-stats-cell" data-level="DANGER">
                    <dd className="map-stats-value">{sensorCounts.DANGER}</dd>
                    <dt className="map-stats-label">{SENSOR_LEVEL_LABELS.DANGER} sensors</dt>
                </div>
                <div className="map-stats-cell" data-level="WARNING">
                    <dd className="map-stats-value">{sensorCounts.WARNING}</dd>
                    <dt className="map-stats-label">{SENSOR_LEVEL_LABELS.WARNING} sensors</dt>
                </div>
                <div className="map-stats-cell" data-level="OFFLINE">
                    <dd className="map-stats-value">{sensorCounts.OFFLINE}</dd>
                    <dt className="map-stats-label">{SENSOR_LEVEL_LABELS.OFFLINE} sensors</dt>
                </div>
                <div className="map-stats-cell" data-level="SAFE">
                    <dd className="map-stats-value">{openIncidentCount}</dd>
                    <dt className="map-stats-label">Open problems</dt>
                </div>
            </dl>
        </FloatingPanel>
    );
}

export default MapStats;
