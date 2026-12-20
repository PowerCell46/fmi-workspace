interface DistrictCenter {
    name: string;
    latitude: number;
    longitude: number;
}

const DISTRICT_CENTERS: DistrictCenter[] = [
    { name: 'Center', latitude: 42.6977, longitude: 23.3219 },
    { name: 'Lozenets', latitude: 42.6730, longitude: 23.3170 },
    { name: 'Mladost', latitude: 42.6500, longitude: 23.3800 },
    { name: 'Studentski grad', latitude: 42.6500, longitude: 23.3400 },
    { name: 'Iztok', latitude: 42.6850, longitude: 23.3600 },
    { name: 'Lyulin', latitude: 42.7160, longitude: 23.2500 },
    { name: 'Nadezhda', latitude: 42.7300, longitude: 23.3200 },
    { name: 'Ovcha kupel', latitude: 42.6800, longitude: 23.2600 },
];

export const DISTRICT_NAMES: string[] = DISTRICT_CENTERS.map((district) => district.name);

function squaredDistance(center: DistrictCenter, latitude: number, longitude: number): number {
    return (center.latitude - latitude) ** 2 + (center.longitude - longitude) ** 2;
}

// Mock stand-in: the server will resolve the district with a PostGIS point-in-polygon query instead.
export function findDistrictName(latitude: number, longitude: number): string {
    const nearestCenter = DISTRICT_CENTERS.reduce((nearest, center) => (
        squaredDistance(center, latitude, longitude) < squaredDistance(nearest, latitude, longitude) ? center : nearest
    ));

    return nearestCenter.name;
}
