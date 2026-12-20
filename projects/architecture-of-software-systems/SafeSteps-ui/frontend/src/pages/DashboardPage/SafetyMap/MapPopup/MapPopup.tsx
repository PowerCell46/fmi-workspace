import type { ReactNode } from 'react';
import { Popup } from 'react-leaflet';
import type { PointTuple } from 'leaflet';

// Keeps an opened popup clear of the floating panels along the top and bottom edges of the map.
const PAN_PADDING_TOP_LEFT: PointTuple = [16, 150];

const PAN_PADDING_BOTTOM_RIGHT: PointTuple = [16, 150];

interface MapPopupProps {
    children: ReactNode;
}

function MapPopup({ children }: MapPopupProps) {
    return (
        <Popup
            className="safety-map-popup"
            autoPanPaddingTopLeft={PAN_PADDING_TOP_LEFT}
            autoPanPaddingBottomRight={PAN_PADDING_BOTTOM_RIGHT}
        >
            {children}
        </Popup>
    );
}

export default MapPopup;
