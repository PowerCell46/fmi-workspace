import type { Incident } from '../../../api/incidents';
import { formatTimeAgo } from '../../../utils/dateTime';
import { formatDistance } from '../../../utils/distance';
import { PROBLEM_TYPE_LABELS } from '../../../utils/problemTypes';
import { ADVANCE_ACTION_LABELS } from '../resolutionStatus';
import { SEVERITY_LABELS } from '../severity';
import ResolutionAction from './ResolutionAction/ResolutionAction';
import './IncidentRow.css';

const COORDINATE_DECIMALS = 5;

interface IncidentRowProps {
    incident: Incident;
    distanceInMeters: number;
    onAdvance: () => void;
}

function IncidentRow({ incident, distanceInMeters, onAdvance }: IncidentRowProps) {
    const problemTypeLabel = PROBLEM_TYPE_LABELS[incident.problemType];
    const advanceActionLabel = ADVANCE_ACTION_LABELS[incident.resolutionStatus];
    const coordinates = `${incident.latitude.toFixed(COORDINATE_DECIMALS)}, ${incident.longitude.toFixed(COORDINATE_DECIMALS)}`;

    return (
        <article className="incident-row">
            <img
                className="incident-row-photo"
                src={incident.imageUrl}
                alt={`Photo of the problem: ${problemTypeLabel}`}
                width="48"
                height="48"
            />
            <h2 className="incident-row-title">{problemTypeLabel}</h2>
            <p className="incident-row-severity" data-severity={incident.severityLevel}>
                <span className="incident-row-severity-dot" aria-hidden="true" />
                {SEVERITY_LABELS[incident.severityLevel]}
            </p>
            <p className="incident-row-cell">{coordinates}</p>
            <p className="incident-row-cell">{formatTimeAgo(incident.filedAt)}</p>
            <p className="incident-row-distance">{formatDistance(distanceInMeters)}</p>
            <div className="incident-row-action">
                {advanceActionLabel && (
                    <ResolutionAction
                        label={advanceActionLabel}
                        onConfirm={onAdvance}
                    />
                )}
            </div>
        </article>
    );
}

export default IncidentRow;
