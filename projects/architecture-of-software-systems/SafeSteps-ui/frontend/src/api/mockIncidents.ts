import type { Incident, ResolutionStatus, SeverityLevel } from './incidents';
import type { FiledProblemType } from './filedProblems';

const MS_PER_MINUTE = 60_000;

function mockIncident(
    id: string,
    imageUrl: string,
    minutesAgo: number,
    problemType: FiledProblemType,
    severityLevel: SeverityLevel,
    latitude: number,
    longitude: number,
    resolutionStatus: ResolutionStatus = 'NEW',
    claimedBy: string | null = null,
): Incident {
    return {
        id,
        versionNumber: 0,
        observedAt: new Date(Date.now() - minutesAgo * MS_PER_MINUTE),
        problemType,
        latitude,
        longitude,
        imageUrl,
        severityLevel,
        resolutionStatus,
        claimedBy,
    };
}

export const MOCK_INCIDENTS: Incident[] = [
    mockIncident('1', '/incidents/flooded-surface.jpg', 4, 'FLOODED_SURFACE', 'EXTRA_HIGH', 42.6985, 23.3235),
    mockIncident('2', '/incidents/fallen-tree.jpg', 18, 'OBSTRUCTION', 'EXTRA_HIGH', 42.6841, 23.3190, 'ACKNOWLEDGED', 'maria'),
    mockIncident('3', '/incidents/icy-sidewalk.jpg', 35, 'SLIPPERY_SURFACE', 'EXTRA_HIGH', 42.7102, 23.3402),
    mockIncident('4', '/incidents/pothole.jpg', 52, 'SURFACE_DAMAGE', 'HIGH', 42.6950, 23.3300, 'IN_PROGRESS', 'demo'),
    mockIncident('5', '/incidents/leaning-pole.jpg', 95, 'DAMAGED_INFRASTRUCTURE', 'HIGH', 42.6660, 23.3470),
    mockIncident('6', '/incidents/clogged-drain.jpg', 140, 'DRAINAGE_ISSUE', 'HIGH', 42.7300, 23.2800),
    mockIncident('7', '/incidents/curb-ramp.jpg', 210, 'ACCESSIBILITY', 'MEDIUM', 42.6990, 23.3180),
    mockIncident('8', '/incidents/sinkhole.jpg', 600, 'SURFACE_DAMAGE', 'MEDIUM', 42.6500, 23.3900),
    mockIncident('9', '/incidents/shattered-bus-shelter.jpg', 1500, 'OTHER', 'LOW', 42.6770, 23.3210, 'RESOLVED', 'maria'),
    mockIncident('10', '/incidents/car-on-sidewalk.jpg', 2900, 'OBSTRUCTION', 'LOW', 42.7450, 23.3000),
];
