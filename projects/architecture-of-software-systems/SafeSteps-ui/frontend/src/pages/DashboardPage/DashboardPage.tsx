import { useEffect } from 'react';
import './DashboardPage.css';

function DashboardPage() {
    useEffect(() => {
        document.title = 'SafeSteps – Dashboard';
    }, []);

    return (
        <section className="dashboard-page">
            <h1 className="dashboard-page-title">Dashboard</h1>
            <p className="dashboard-page-lead">Nothing here yet. Use "Report a problem" to file one.</p>
        </section>
    );
}

export default DashboardPage;
