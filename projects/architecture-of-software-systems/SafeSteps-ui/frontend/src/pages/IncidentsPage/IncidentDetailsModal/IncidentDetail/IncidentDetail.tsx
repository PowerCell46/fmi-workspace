import Icon, { type IconName } from '../../../../components/Icon/Icon';
import './IncidentDetail.css';

interface IncidentDetailProps {
    iconName: IconName;
    label: string;
    value: string;
}

function IncidentDetail({ iconName, label, value }: IncidentDetailProps) {
    return (
        <div className="incident-detail">
            <dt className="incident-detail-label">
                <Icon name={iconName} className="incident-detail-icon" />
                {label}
            </dt>
            <dd className="incident-detail-value">{value}</dd>
        </div>
    );
}

export default IncidentDetail;
