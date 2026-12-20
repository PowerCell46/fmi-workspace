import { Marker } from 'react-leaflet';
import { Link } from 'react-router-dom';
import type { Incident } from '../../../../api/incidents';
import { ROUTES } from '../../../../routes';
import { formatTimeAgo } from '../../../../utils/dateTime';
import { PROBLEM_TYPE_LABELS } from '../../../../utils/problemTypes';
import { RESOLUTION_STATUS_LABELS } from '../../../IncidentsPage/resolutionStatus';
import SeverityBadge from '../../../IncidentsPage/SeverityBadge/SeverityBadge';
import { INCIDENT_ICONS } from '../incidentIcons';
import MapPopup from '../MapPopup/MapPopup';
import './IncidentMarker.css';

interface IncidentMarkerProps {
    incident: Incident;
    hasOperatorAccess: boolean;
}

function IncidentMarker({ incident, hasOperatorAccess }: IncidentMarkerProps) {
    const problemTypeLabel = PROBLEM_TYPE_LABELS[incident.problemType];

    return (
        <Marker
            position={[incident.latitude, incident.longitude]}
            icon={INCIDENT_ICONS[incident.severityLevel]}
        >
            <MapPopup>
                <article className="incident-marker-popup">
                    <img
                        className="incident-marker-photo"
                        src={incident.imageUrl}
                        alt={`Photo of the problem: ${problemTypeLabel}`}
                    />
                    <h2 className="incident-marker-title">{problemTypeLabel}</h2>
                    <SeverityBadge severityLevel={incident.severityLevel} />
                    <p className="incident-marker-detail">
                        {RESOLUTION_STATUS_LABELS[incident.resolutionStatus]} · observed {formatTimeAgo(incident.observedAt)}
                    </p>
                    {hasOperatorAccess && incident.claimedBy && (
                        <p className="incident-marker-detail">Claimed by {incident.claimedBy}</p>
                    )}
                    {hasOperatorAccess && (
                        <Link className="incident-marker-link" to={ROUTES.incidents}>Open in Incidents</Link>
                    )}
                </article>
            </MapPopup>
        </Marker>
    );
}

export default IncidentMarker;
