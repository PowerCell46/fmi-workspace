import { useEffect, useState } from 'react';
import type { Incident, ResolutionStatus } from '../../api/incidents';
import { distanceInMeters } from '../../utils/distance';
import type { DevicePosition } from '../../utils/geolocation';
import IncidentDetailsModal from './IncidentDetailsModal/IncidentDetailsModal';
import IncidentRow from './IncidentRow/IncidentRow';
import { RESOLUTION_STATUS_LABELS, RESOLUTION_STATUSES } from './resolutionStatus';
import { matchesSeverityFilter, SEVERITY_LEVELS, type SeverityFilterOption } from './severity';
import SeverityFilter from './SeverityFilter/SeverityFilter';
import { useIncidents } from './useIncidents';
import { useOperatorLocation } from './useOperatorLocation';
import './IncidentsPage.css';

interface IncidentWithDistance {
    incident: Incident;
    distanceInMeters: number;
}

function sortBySeverityThenDistance(incidents: Incident[], operatorPosition: DevicePosition): IncidentWithDistance[] {
    return incidents
        .map((incident) => ({
            incident,
            distanceInMeters: distanceInMeters(operatorPosition, incident),
        }))
        .toSorted((first, second) => (
            SEVERITY_LEVELS.indexOf(first.incident.severityLevel) - SEVERITY_LEVELS.indexOf(second.incident.severityLevel)
            || first.distanceInMeters - second.distanceInMeters
        ));
}

function IncidentsPage() {
    const { incidents, status, advanceIncident } = useIncidents();
    const location = useOperatorLocation();
    const [activeResolutionStatus, setActiveResolutionStatus] = useState<ResolutionStatus>(RESOLUTION_STATUSES[0]);
    const [severityFilter, setSeverityFilter] = useState<SeverityFilterOption>('ALL');
    const [openedEntry, setOpenedEntry] = useState<IncidentWithDistance | null>(null);

    useEffect(() => {
        document.title = 'SafeSteps – Incidents';
    }, []);

    if (status === 'error') {
        return <p className="incidents-page-message">The incidents could not be loaded.</p>;
    }

    if (status === 'loading' || !location) {
        return <p className="incidents-page-message">Loading…</p>;
    }

    const filteredIncidents = incidents.filter((incident) => matchesSeverityFilter(incident.severityLevel, severityFilter));
    const activeIncidents = filteredIncidents.filter((incident) => incident.resolutionStatus === activeResolutionStatus);
    const sortedIncidents = sortBySeverityThenDistance(activeIncidents, location.position);

    return (
        <section className="incidents-page">
            <h1 className="incidents-page-title">Incidents</h1>
            <p className="incidents-page-lead">
                {location.isFallback
                    ? 'Your location is not available, so distances are measured from the center of Sofia.'
                    : 'Most severe first, then nearest to you.'}
            </p>
            <div className="incidents-page-tabs" role="tablist" aria-label="Resolution status">
                {RESOLUTION_STATUSES.map((resolutionStatus) => (
                    <button
                        key={resolutionStatus}
                        type="button"
                        id={`incidents-tab-${resolutionStatus}`}
                        className="incidents-page-tab"
                        role="tab"
                        aria-selected={resolutionStatus === activeResolutionStatus}
                        aria-controls="incidents-panel"
                        onClick={() => setActiveResolutionStatus(resolutionStatus)}
                    >
                        {RESOLUTION_STATUS_LABELS[resolutionStatus]}
                        <span className="incidents-page-tab-count">
                            {filteredIncidents.filter((incident) => incident.resolutionStatus === resolutionStatus).length}
                        </span>
                    </button>
                ))}
            </div>
            <SeverityFilter
                activeOption={severityFilter}
                onChange={setSeverityFilter}
            />
            <div
                id="incidents-panel"
                role="tabpanel"
                aria-labelledby={`incidents-tab-${activeResolutionStatus}`}
            >
                {sortedIncidents.length === 0
                    ? <p className="incidents-page-message">No incidents match this status and severity.</p>
                    : (
                        <>
                        <div className="incidents-page-columns" aria-hidden="true">
                            <span>Photo</span>
                            <span>Problem</span>
                            <span>Severity</span>
                            <span>Coordinates</span>
                            <span>Filed</span>
                            <span>Distance</span>
                            <span />
                        </div>
                        <ul className="incidents-page-list">
                            {sortedIncidents.map((entry) => (
                                <li key={entry.incident.id}>
                                    <IncidentRow
                                        incident={entry.incident}
                                        distanceInMeters={entry.distanceInMeters}
                                        onOpen={() => setOpenedEntry(entry)}
                                        onAdvance={() => advanceIncident(entry.incident.id)}
                                    />
                                </li>
                            ))}
                        </ul>
                        </>
                    )}
            </div>
            {openedEntry && (
                <IncidentDetailsModal
                    incident={openedEntry.incident}
                    distanceInMeters={openedEntry.distanceInMeters}
                    onClose={() => setOpenedEntry(null)}
                />
            )}
        </section>
    );
}

export default IncidentsPage;
