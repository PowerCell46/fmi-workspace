import type { DevicePosition } from './geolocation';

const EARTH_RADIUS_METERS = 6_371_000;

const METERS_PER_KILOMETER = 1000;

const SHORT_DISTANCE_ROUNDING_METERS = 10;

function toRadians(degrees: number): number {
    return (degrees * Math.PI) / 180;
}

export function distanceInMeters(from: DevicePosition, to: DevicePosition): number {
    const latitudeDelta = toRadians(to.latitude - from.latitude);
    const longitudeDelta = toRadians(to.longitude - from.longitude);

    const haversine = Math.sin(latitudeDelta / 2) ** 2
        + Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(longitudeDelta / 2) ** 2;

    return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(haversine));
}

export function formatDistance(meters: number): string {
    if (meters < METERS_PER_KILOMETER) {
        const roundedMeters = Math.round(meters / SHORT_DISTANCE_ROUNDING_METERS) * SHORT_DISTANCE_ROUNDING_METERS;

        return `${roundedMeters} m`;
    }

    return `${(meters / METERS_PER_KILOMETER).toFixed(1)} km`;
}
