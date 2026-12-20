import { useEffect, useRef, type MouseEvent } from 'react';
import { canRelease, type Incident } from '../../../api/incidents';
import Icon from '../../../components/Icon/Icon';
import { formatDateTime, formatTimeAgo } from '../../../utils/dateTime';
import { formatDistance } from '../../../utils/distance';
import { PROBLEM_TYPE_LABELS } from '../../../utils/problemTypes';
import { formatCoordinates } from '../formatCoordinates';
import { RESOLUTION_STATUS_LABELS } from '../resolutionStatus';
import ResolutionAction from '../ResolutionAction/ResolutionAction';
import SeverityBadge from '../SeverityBadge/SeverityBadge';
import CopyableValue from './CopyableValue/CopyableValue';
import IncidentDetail from './IncidentDetail/IncidentDetail';
import './IncidentDetailsModal.css';

interface IncidentDetailsModalProps {
    incident: Incident;
    distanceInMeters: number;
    operatorUsername: string;
    onClose: () => void;
    onRelease: () => void;
}

function IncidentDetailsModal({ incident, distanceInMeters, operatorUsername, onClose, onRelease }: IncidentDetailsModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const problemTypeLabel = PROBLEM_TYPE_LABELS[incident.problemType];

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }
    }, []);

    // The dialog has no padding of its own, so a click that lands on it directly hit the backdrop.
    function handleDialogClick(event: MouseEvent<HTMLDialogElement>) {
        if (event.target === event.currentTarget) {
            onClose();
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className="incident-details-modal"
            aria-labelledby="incident-details-title"
            onClick={handleDialogClick}
            onClose={onClose}
        >
            <div className="incident-details-modal-media">
                <img
                    className="incident-details-modal-photo"
                    src={incident.imageUrl}
                    alt={`Photo of the problem: ${problemTypeLabel}`}
                />
                <div className="incident-details-modal-severity">
                    <SeverityBadge severityLevel={incident.severityLevel} />
                </div>
                <button
                    type="button"
                    className="incident-details-modal-close"
                    aria-label="Close"
                    onClick={onClose}
                >
                    <Icon name="close" className="incident-details-modal-close-icon" />
                </button>
            </div>
            <div className="incident-details-modal-body">
                <h2 id="incident-details-title" className="incident-details-modal-title">{problemTypeLabel}</h2>
                <p className="incident-details-modal-subtitle">Observed {formatTimeAgo(incident.observedAt)}</p>
                <dl className="incident-details-modal-details">
                    <IncidentDetail
                        iconName="tag"
                        label="Status"
                        value={RESOLUTION_STATUS_LABELS[incident.resolutionStatus]}
                    />
                    <IncidentDetail
                        iconName="clock"
                        label="Observed at"
                        value={formatDateTime(incident.observedAt)}
                    />
                    <IncidentDetail
                        iconName="user"
                        label="Claimed by"
                        value={incident.claimedBy ?? 'Nobody yet'}
                    />
                    <IncidentDetail
                        iconName="pin"
                        label="Coordinates"
                        value={<CopyableValue text={formatCoordinates(incident)} />}
                    />
                    <IncidentDetail
                        iconName="crosshair"
                        label="Distance"
                        value={formatDistance(distanceInMeters)}
                    />
                </dl>
                {canRelease(incident, operatorUsername) && (
                    <div className="incident-details-modal-actions">
                        <ResolutionAction label="Release" onConfirm={onRelease} />
                    </div>
                )}
            </div>
        </dialog>
    );
}

export default IncidentDetailsModal;
