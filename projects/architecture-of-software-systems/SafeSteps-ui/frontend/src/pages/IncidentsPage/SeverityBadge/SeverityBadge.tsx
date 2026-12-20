import type { SeverityLevel } from '../../../api/incidents';
import { SEVERITY_LABELS } from '../severity';
import './SeverityBadge.css';

interface SeverityBadgeProps {
    severityLevel: SeverityLevel;
}

function SeverityBadge({ severityLevel }: SeverityBadgeProps) {
    return (
        <span className="severity-badge" data-severity={severityLevel}>
            <span className="severity-badge-dot" aria-hidden="true" />
            {SEVERITY_LABELS[severityLevel]}
        </span>
    );
}

export default SeverityBadge;
