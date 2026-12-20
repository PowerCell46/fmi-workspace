import { gps, parse } from 'exifr';

export interface PhotoCoordinates {
    latitude: number;
    longitude: number;
}

export interface PhotoMetadata {
    coordinates: PhotoCoordinates | null;
    takenAt: Date | null;
}

const NO_METADATA: PhotoMetadata = {
    coordinates: null,
    takenAt: null,
};

function isValidDate(value: unknown): value is Date {
    return value instanceof Date && !Number.isNaN(value.getTime());
}

export async function readPhotoMetadata(photo: File): Promise<PhotoMetadata> {
    try {
        const [position, tags] = await Promise.all([
            gps(photo),
            parse(photo, ['DateTimeOriginal']),
        ]);
        const takenAt: unknown = tags?.DateTimeOriginal;

        return {
            coordinates: position ? { latitude: position.latitude, longitude: position.longitude } : null,
            takenAt: isValidDate(takenAt) ? takenAt : null,
        };

    } catch {
        // Photos without readable metadata are normal, so the form simply falls back to manual entry.
        return NO_METADATA;
    }
}
