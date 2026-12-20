export interface DevicePosition {
    latitude: number;
    longitude: number;
}

export class GeolocationError extends Error {
    readonly isPermissionDenied: boolean;

    constructor(isPermissionDenied: boolean) {
        super('The device location is not available.');
        this.isPermissionDenied = isPermissionDenied;
    }
}

export function requestDevicePosition(): Promise<DevicePosition> {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new GeolocationError(false));

            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => resolve({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            }),
            (error) => reject(new GeolocationError(error.code === error.PERMISSION_DENIED)),
        );
    });
}
