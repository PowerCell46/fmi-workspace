import { divIcon, type DivIcon } from 'leaflet';
import type { SeverityLevel } from '../../../api/incidents';

const PIN_OUTLINE = 'M16 1C8 1 2 7.2 2 15c0 10 14 26 14 26s14-16 14-26C30 7.2 24 1 16 1z';

// The wrapper has no size of its own; the pin inside stands on the coordinate with its tip.
function buildIncidentIcon(severityLevel: SeverityLevel): DivIcon {
    return divIcon({
        className: 'safety-map-pin-anchor',
        html: `
            <span class="safety-map-pin" data-severity="${severityLevel}">
                <svg viewBox="0 0 32 42" aria-hidden="true">
                    <path class="safety-map-pin-body" d="${PIN_OUTLINE}" />
                    <rect class="safety-map-pin-mark" x="14.5" y="8" width="3" height="9" rx="1.5" />
                    <circle class="safety-map-pin-mark" cx="16" cy="21" r="1.8" />
                </svg>
            </span>
        `,
        iconSize: [0, 0],
    });
}

export const INCIDENT_ICONS: Record<SeverityLevel, DivIcon> = {
    LOW: buildIncidentIcon('LOW'),
    MEDIUM: buildIncidentIcon('MEDIUM'),
    HIGH: buildIncidentIcon('HIGH'),
    EXTRA_HIGH: buildIncidentIcon('EXTRA_HIGH'),
};
