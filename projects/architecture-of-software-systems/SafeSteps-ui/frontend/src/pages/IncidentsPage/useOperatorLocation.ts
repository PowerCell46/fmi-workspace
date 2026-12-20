import { useEffect, useState } from 'react';
import { requestDevicePosition, type DevicePosition } from '../../utils/geolocation';

const SOFIA_CENTER: DevicePosition = {
    latitude: 42.6977,
    longitude: 23.3219,
};

export interface OperatorLocation {
    position: DevicePosition;
    isFallback: boolean;
}

// Null until the browser has answered, so the list is never sorted by a position that is about to change.
export function useOperatorLocation(): OperatorLocation | null {
    const [location, setLocation] = useState<OperatorLocation | null>(null);

    useEffect(() => {
        let isCancelled = false;

        requestDevicePosition()
            .then((position): OperatorLocation => ({
                position,
                isFallback: false,
            }))
            .catch((): OperatorLocation => ({
                position: SOFIA_CENTER,
                isFallback: true,
            }))
            .then((resolvedLocation) => {
                if (isCancelled) {
                    return;
                }

                setLocation(resolvedLocation);
            });

        return () => {
            isCancelled = true;
        };
    }, []);

    return location;
}
