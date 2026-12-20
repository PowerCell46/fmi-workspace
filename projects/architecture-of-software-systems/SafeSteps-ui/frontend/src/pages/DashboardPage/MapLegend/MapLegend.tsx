import type { SeverityLevel } from '../../../api/incidents';
import { SEVERITY_LABELS, SEVERITY_LEVELS } from '../../IncidentsPage/severity';
import FloatingPanel from '../FloatingPanel/FloatingPanel';
import { SENSOR_LEVEL_LABELS, SENSOR_LEVELS, type SensorLevel } from '../sensorLevel';
import './MapLegend.css';

const LEGEND_SEVERITIES: SeverityLevel[] = [...SEVERITY_LEVELS].reverse();

function MapLegend() {
    return (
        <FloatingPanel label="Legend">
            <h2 className="map-legend-title">Sensors</h2>
            <ul className="map-legend-list">
                {SENSOR_LEVELS.map((level: SensorLevel) => (
                    <li key={level} className="map-legend-item" data-level={level}>
                        <span className="map-legend-dot" aria-hidden="true" />
                        {SENSOR_LEVEL_LABELS[level]}
                    </li>
                ))}
            </ul>
            <h2 className="map-legend-title">Problems</h2>
            <ul className="map-legend-list">
                {LEGEND_SEVERITIES.map((severityLevel) => (
                    <li key={severityLevel} className="map-legend-item" data-severity={severityLevel}>
                        <span className="map-legend-pin" aria-hidden="true" />
                        {SEVERITY_LABELS[severityLevel]}
                    </li>
                ))}
            </ul>
        </FloatingPanel>
    );
}

export default MapLegend;
