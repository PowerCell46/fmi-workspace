import type { ResolutionStatus } from '../../api/incidents';

// Left to right in the tab bar: the order a problem moves through.
export const RESOLUTION_STATUSES: ResolutionStatus[] = ['NEW', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED'];

export const RESOLUTION_STATUS_LABELS: Record<ResolutionStatus, string> = {
    NEW: 'New',
    ACKNOWLEDGED: 'Acknowledged',
    IN_PROGRESS: 'In progress',
    RESOLVED: 'Resolved',
};

// What the operator does to move a problem out of each status; a resolved problem has no next step.
export const ADVANCE_ACTION_LABELS: Record<ResolutionStatus, string | null> = {
    NEW: 'Acknowledge',
    ACKNOWLEDGED: 'Start work',
    IN_PROGRESS: 'Resolve',
    RESOLVED: null,
};
