import type { Incident } from '../../api/incidents';

const COORDINATE_DECIMALS = 5;

export function formatCoordinates(incident: Incident): string {
    return `${incident.latitude.toFixed(COORDINATE_DECIMALS)}, ${incident.longitude.toFixed(COORDINATE_DECIMALS)}`;
}
