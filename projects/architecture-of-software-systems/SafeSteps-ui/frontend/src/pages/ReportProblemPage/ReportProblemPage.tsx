import { useEffect, useState } from 'react';
import GlassPanel from '../../components/GlassPanel/GlassPanel';
import ReportConfirmation from './ReportConfirmation/ReportConfirmation';
import ReportForm from './ReportForm/ReportForm';
import './ReportProblemPage.css';

function ReportProblemPage() {
    const [isSubmitted, setIsSubmitted] = useState(false);

    useEffect(() => {
        document.title = 'SafeSteps – Report a problem';
    }, []);

    return (
        <div className="report-problem-page">
            <GlassPanel isWide>
                <h1 className="report-problem-page-title">Report a problem</h1>
                <p className="report-problem-page-lead">
                    Add a photo and pick a type. We read the place and time from the photo when we can.
                </p>
                {isSubmitted
                    ? <ReportConfirmation onReportAnother={() => setIsSubmitted(false)} />
                    : <ReportForm onSubmitted={() => setIsSubmitted(true)} />}
            </GlassPanel>
        </div>
    );
}

export default ReportProblemPage;
