import type { Incident, ResolutionStatus, SeverityLevel } from './incidents';
import { findDistrictName } from './districts';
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
        district: findDistrictName(latitude, longitude),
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
    mockIncident('11', '/incidents/icy-sidewalk.jpg', 25, 'SLIPPERY_SURFACE', 'HIGH', 42.6540, 23.3760),
    mockIncident('12', '/incidents/pothole.jpg', 70, 'SURFACE_DAMAGE', 'MEDIUM', 42.6720, 23.3140),
    mockIncident('13', '/incidents/flooded-surface.jpg', 110, 'FLOODED_SURFACE', 'EXTRA_HIGH', 42.6510, 23.3450, 'ACKNOWLEDGED', 'maria'),
    mockIncident('14', '/incidents/clogged-drain.jpg', 180, 'DRAINAGE_ISSUE', 'MEDIUM', 42.7180, 23.2550),
    mockIncident('15', '/incidents/fallen-tree.jpg', 260, 'OBSTRUCTION', 'HIGH', 42.6870, 23.3590, 'IN_PROGRESS', 'demo'),
    mockIncident('16', '/incidents/curb-ramp.jpg', 340, 'ACCESSIBILITY', 'LOW', 42.7010, 23.3260),
    mockIncident('17', '/incidents/leaning-pole.jpg', 430, 'DAMAGED_INFRASTRUCTURE', 'EXTRA_HIGH', 42.7280, 23.3150),
    mockIncident('18', '/incidents/icy-sidewalk.jpg', 520, 'SLIPPERY_SURFACE', 'HIGH', 42.6790, 23.2640),
    mockIncident('19', '/incidents/sinkhole.jpg', 800, 'SURFACE_DAMAGE', 'EXTRA_HIGH', 42.6480, 23.3820),
    mockIncident('20', '/incidents/shattered-bus-shelter.jpg', 960, 'DAMAGED_INFRASTRUCTURE', 'MEDIUM', 42.6960, 23.3180),
    mockIncident('21', '/incidents/car-on-sidewalk.jpg', 1200, 'OBSTRUCTION', 'LOW', 42.6740, 23.3210),
    mockIncident('22', '/incidents/pothole.jpg', 1800, 'SURFACE_DAMAGE', 'MEDIUM', 42.7120, 23.2480, 'ACKNOWLEDGED', 'maria'),
    mockIncident('23', '/incidents/clogged-drain.jpg', 2200, 'DRAINAGE_ISSUE', 'HIGH', 42.6880, 23.3640),
    mockIncident('24', '/incidents/flooded-surface.jpg', 3300, 'FLOODED_SURFACE', 'LOW', 42.7330, 23.3240, 'RESOLVED', 'demo'),
];
