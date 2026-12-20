import { useEffect, useState } from 'react';
import { subscribeToMapEvents, type MapEvent } from '../../api/mapEvents';
import { fetchIncidents, type Incident } from '../../api/incidents';
import { fetchSensors, type Sensor } from '../../api/sensors';

type MapDataStatus = 'loading' | 'ready' | 'error';

interface MapData {
    sensors: Sensor[];
    openIncidents: Incident[];
    status: MapDataStatus;
}

function withReport(sensors: Sensor[], sensorId: string, report: Sensor['latestReport']): Sensor[] {
    return sensors.map((sensor) => (
        sensor.id === sensorId ? { ...sensor, latestReport: report } : sensor
    ));
}

function withIncident(incidents: Incident[], changedIncident: Incident): Incident[] {
    const isKnown = incidents.some((incident) => incident.id === changedIncident.id);

    if (!isKnown) {
        return [...incidents, changedIncident];
    }

    return incidents.map((incident) => (
        incident.id === changedIncident.id ? changedIncident : incident
    ));
}

export function useMapData(): MapData {
    const [sensors, setSensors] = useState<Sensor[]>([]);
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [status, setStatus] = useState<MapDataStatus>('loading');

    useEffect(() => {
        let isCancelled = false;

        Promise.all([fetchSensors(), fetchIncidents()])
            .then(([loadedSensors, loadedIncidents]) => {
                if (isCancelled) {
                    return;
                }

                setSensors(loadedSensors);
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

    useEffect(() => {
        function handleMapEvent(event: MapEvent) {
            if (event.type === 'SENSOR_REPORTED') {
                setSensors((currentSensors) => withReport(currentSensors, event.sensorId, event.report));

            } else {
                setIncidents((currentIncidents) => withIncident(currentIncidents, event.incident));
            }
        }

        return subscribeToMapEvents(handleMapEvent);
    }, []);

    // A resolved problem leaves the map, so only the ones still open are drawn.
    const openIncidents = incidents.filter((incident) => incident.resolutionStatus !== 'RESOLVED');

    return {
        sensors,
        openIncidents,
        status,
    };
}
