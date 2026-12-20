import { canAdvance, type Incident } from '../../../api/incidents';
import { formatTimeAgo } from '../../../utils/dateTime';
import { formatDistance } from '../../../utils/distance';
import { PROBLEM_TYPE_LABELS } from '../../../utils/problemTypes';
import { ADVANCE_ACTION_LABELS } from '../resolutionStatus';
import { formatCoordinates } from '../formatCoordinates';
import SeverityBadge from '../SeverityBadge/SeverityBadge';
import ResolutionAction from '../ResolutionAction/ResolutionAction';
import './IncidentRow.css';

interface IncidentRowProps {
    incident: Incident;
    distanceInMeters: number;
    operatorUsername: string;
    onOpen: () => void;
    onAdvance: () => void;
}

function IncidentRow({ incident, distanceInMeters, operatorUsername, onOpen, onAdvance }: IncidentRowProps) {
    const problemTypeLabel = PROBLEM_TYPE_LABELS[incident.problemType];
    const advanceActionLabel = canAdvance(incident, operatorUsername)
        ? ADVANCE_ACTION_LABELS[incident.resolutionStatus]
        : null;

    return (
        <article className="incident-row" onClick={onOpen}>
            <img
                className="incident-row-photo"
                src={incident.imageUrl}
                alt={`Photo of the problem: ${problemTypeLabel}`}
                width="48"
                height="48"
            />
            <h2 className="incident-row-title">
                <button type="button" className="incident-row-open">{problemTypeLabel}</button>
            </h2>
            <div className="incident-row-severity">
                <SeverityBadge severityLevel={incident.severityLevel} />
            </div>
            <p className="incident-row-cell">{formatCoordinates(incident)}</p>
            <p className="incident-row-cell">{formatTimeAgo(incident.observedAt)}</p>
            <p className="incident-row-cell">{incident.claimedBy ?? '—'}</p>
            <p className="incident-row-distance">{formatDistance(distanceInMeters)}</p>
            <div className="incident-row-action" onClick={(event) => event.stopPropagation()}>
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
