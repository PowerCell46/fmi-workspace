import { MOCK_INCIDENTS } from './mockIncidents';
import type { FiledProblemType } from './filedProblems';

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTRA_HIGH';

export type ResolutionStatus = 'NEW' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED';

// A problem only moves forward, one step at a time.
const NEXT_RESOLUTION_STATUS: Record<ResolutionStatus, ResolutionStatus | null> = {
    NEW: 'ACKNOWLEDGED',
    ACKNOWLEDGED: 'IN_PROGRESS',
    IN_PROGRESS: 'RESOLVED',
    RESOLVED: null,
};

export interface Incident {
    id: string;
    filedAt: Date;
    problemType: FiledProblemType;
    latitude: number;
    longitude: number;
    imageUrl: string;
    severityLevel: SeverityLevel;
    resolutionStatus: ResolutionStatus;
}

// Kept at module level so a status change survives leaving and re-opening the page.
let storedIncidents: Incident[] = MOCK_INCIDENTS;

// Returns mock data until the server has GET and PATCH endpoints for filed problems.
export function fetchIncidents(): Promise<Incident[]> {
    return Promise.resolve(storedIncidents);
}

export function advanceResolutionStatus(incidentId: string): Promise<Incident> {
    const incident = storedIncidents.find((storedIncident) => storedIncident.id === incidentId);
    const nextStatus = incident ? NEXT_RESOLUTION_STATUS[incident.resolutionStatus] : null;

    if (!incident || !nextStatus) {
        return Promise.reject(new Error(`Incident ${incidentId} cannot be advanced.`));
    }

    const advancedIncident: Incident = {
        ...incident,
        resolutionStatus: nextStatus,
    };

    storedIncidents = storedIncidents.map((storedIncident) => (
        storedIncident.id === incidentId ? advancedIncident : storedIncident
    ));

    return Promise.resolve(advancedIncident);
}
