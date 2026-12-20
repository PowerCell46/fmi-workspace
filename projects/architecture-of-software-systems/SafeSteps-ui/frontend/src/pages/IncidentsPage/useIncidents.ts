import { useEffect, useState } from 'react';
import {
    advanceResolutionStatus,
    fetchIncidents,
    IncidentConflictError,
    releaseIncident,
    type Incident,
} from '../../api/incidents';

type IncidentsStatus = 'loading' | 'ready' | 'error';

const SAVE_FAILED_NOTICE = 'The change could not be saved. Please try again.';

function describeConflict(currentIncident: Incident): string {
    const changedBy = currentIncident.claimedBy ?? 'another operator';

    return `This incident was just updated by ${changedBy}. It has been refreshed.`;
}

interface IncidentsState {
    incidents: Incident[];
    status: IncidentsStatus;
    notice: string | null;
    advanceIncident: (incident: Incident) => void;
    releaseClaimedIncident: (incident: Incident) => void;
}

export function useIncidents(operatorUsername: string): IncidentsState {
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [status, setStatus] = useState<IncidentsStatus>('loading');
    const [notice, setNotice] = useState<string | null>(null);

    useEffect(() => {
        let isCancelled = false;

        fetchIncidents()
            .then((loadedIncidents) => {
                if (isCancelled) {
                    return;
                }

                setIncidents(loadedIncidents);
                setStatus('ready');
            })
            .catch(() => {
                if (isCancelled) {
                    return;
                }

                setStatus('error');
            });

        return () => {
            isCancelled = true;
        };
    }, []);

    function replaceIncident(changedIncident: Incident) {
        setIncidents((currentIncidents) => currentIncidents.map((incident) => (
            incident.id === changedIncident.id ? changedIncident : incident
        )));
    }

    function saveChange(change: Promise<Incident>) {
        setNotice(null);

        change
            .then(replaceIncident)
            .catch((error: unknown) => {
                if (error instanceof IncidentConflictError) {
                    replaceIncident(error.currentIncident);
                    setNotice(describeConflict(error.currentIncident));

                } else {
                    setNotice(SAVE_FAILED_NOTICE);
                }
            });
    }

    function advanceIncident(incident: Incident) {
        saveChange(advanceResolutionStatus(incident, operatorUsername));
    }

    function releaseClaimedIncident(incident: Incident) {
        saveChange(releaseIncident(incident, operatorUsername));
    }

    return {
        incidents,
        status,
        notice,
        advanceIncident,
        releaseClaimedIncident,
    };
}
