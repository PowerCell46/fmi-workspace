import { useEffect, useState } from 'react';
import { advanceResolutionStatus, fetchIncidents, type Incident } from '../../api/incidents';

type IncidentsStatus = 'loading' | 'ready' | 'error';

interface IncidentsState {
    incidents: Incident[];
    status: IncidentsStatus;
    advanceIncident: (incidentId: string) => void;
}

export function useIncidents(): IncidentsState {
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [status, setStatus] = useState<IncidentsStatus>('loading');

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

    function advanceIncident(incidentId: string) {
        advanceResolutionStatus(incidentId)
            .then((advancedIncident) => {
                setIncidents((currentIncidents) => currentIncidents.map((incident) => (
                    incident.id === advancedIncident.id ? advancedIncident : incident
                )));
            });
    }

    return {
        incidents,
        status,
        advanceIncident,
    };
}
