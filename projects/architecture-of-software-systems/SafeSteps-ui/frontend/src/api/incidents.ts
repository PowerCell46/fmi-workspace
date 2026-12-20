import { MOCK_INCIDENTS } from './mockIncidents';
import type { FiledProblemType } from './filedProblems';

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTRA_HIGH';

export type ResolutionStatus = 'NEW' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED';

// A problem only moves forward, one step at a time. The step out of NEW is the claim.
const NEXT_RESOLUTION_STATUS: Record<ResolutionStatus, ResolutionStatus | null> = {
    NEW: 'ACKNOWLEDGED',
    ACKNOWLEDGED: 'IN_PROGRESS',
    IN_PROGRESS: 'RESOLVED',
    RESOLVED: null,
};

// A finished problem stays finished, so only a problem still being worked on can be given back.
const RELEASABLE_STATUSES: ResolutionStatus[] = ['ACKNOWLEDGED', 'IN_PROGRESS'];

export interface Incident {
    id: string;
    versionNumber: number;
    observedAt: Date;
    problemType: FiledProblemType;
    latitude: number;
    longitude: number;
    district: string;
    imageUrl: string;
    severityLevel: SeverityLevel;
    resolutionStatus: ResolutionStatus;
    claimedBy: string | null;
}

// Thrown when the incident changed on the server after this client loaded it.
export class IncidentConflictError extends Error {
    readonly currentIncident: Incident;

    constructor(currentIncident: Incident) {
        super(`Incident ${currentIncident.id} was changed by someone else.`);
        this.currentIncident = currentIncident;
    }
}

// Anyone can claim a new problem; after that only the operator who claimed it moves it forward.
export function canAdvance(incident: Incident, operatorUsername: string): boolean {
    if (incident.resolutionStatus === 'NEW') {
        return true;
    }

    return incident.claimedBy === operatorUsername && NEXT_RESOLUTION_STATUS[incident.resolutionStatus] !== null;
}

export function canRelease(incident: Incident, operatorUsername: string): boolean {
    return incident.claimedBy === operatorUsername && RELEASABLE_STATUSES.includes(incident.resolutionStatus);
}

// Kept at module level so a change survives leaving and re-opening the page.
let storedIncidents: Incident[] = MOCK_INCIDENTS;

// Returns mock data until the server has GET and PATCH endpoints for filed problems.
export function fetchIncidents(): Promise<Incident[]> {
    return Promise.resolve(storedIncidents);
}

// Mimics the server's optimistic locking: a change is only accepted for the version the client loaded.
async function changeIncident(
    loadedIncident: Incident,
    change: (storedIncident: Incident) => Incident,
): Promise<Incident> {
    const storedIncident = storedIncidents.find((incident) => incident.id === loadedIncident.id);

    if (!storedIncident) {
        throw new Error(`Incident ${loadedIncident.id} does not exist.`);
    }

    if (storedIncident.versionNumber !== loadedIncident.versionNumber) {
        throw new IncidentConflictError(storedIncident);
    }

    const changedIncident: Incident = {
        ...change(storedIncident),
        versionNumber: storedIncident.versionNumber + 1,
    };

    storedIncidents = storedIncidents.map((incident) => (
        incident.id === changedIncident.id ? changedIncident : incident
    ));

    return changedIncident;
}

// The real server reads the operator from the session, so only this mock needs the username.
export function advanceResolutionStatus(loadedIncident: Incident, operatorUsername: string): Promise<Incident> {
    return changeIncident(loadedIncident, (storedIncident) => {
        const nextStatus = NEXT_RESOLUTION_STATUS[storedIncident.resolutionStatus];

        if (!nextStatus || !canAdvance(storedIncident, operatorUsername)) {
            throw new Error(`Incident ${storedIncident.id} cannot be advanced.`);
        }

        return {
            ...storedIncident,
            resolutionStatus: nextStatus,
            claimedBy: operatorUsername,
        };
    });
}

export function releaseIncident(loadedIncident: Incident, operatorUsername: string): Promise<Incident> {
    return changeIncident(loadedIncident, (storedIncident) => {
        if (!canRelease(storedIncident, operatorUsername)) {
            throw new Error(`Incident ${storedIncident.id} cannot be released.`);
        }

        return {
            ...storedIncident,
            resolutionStatus: 'NEW',
            claimedBy: null,
        };
    });
}
