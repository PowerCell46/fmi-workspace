import Icon from '../../../components/Icon/Icon';
import PrimaryButton from '../../../components/PrimaryButton/PrimaryButton';
import './ReportConfirmation.css';

interface ReportConfirmationProps {
    onReportAnother: () => void;
}

function ReportConfirmation({ onReportAnother }: ReportConfirmationProps) {
    return (
        <div className="report-confirmation" role="status">
            <Icon name="check" className="report-confirmation-icon" />
            <h2 className="report-confirmation-title">Thanks, your report was sent</h2>
            <p className="report-confirmation-lead">The operators who look after the city's pavements will see it.</p>
            <PrimaryButton type="button" isBlock={false} hasArrow={false} onClick={onReportAnother}>
                Report another problem
            </PrimaryButton>
        </div>
    );
}

export default ReportConfirmation;
