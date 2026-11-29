import type { ReactNode } from 'react';
import './HistoryLayout.css';

interface HistoryLayoutProps {
    title: string;
    subtitle: string;
    children: ReactNode;
}

function HistoryLayout({ title, subtitle, children }: HistoryLayoutProps) {
    return (
        <main className="history-layout">
            <h1 className="history-layout-title">{title}</h1>
            <p className="history-layout-subtitle">{subtitle}</p>
            {children}
        </main>
    );
}

export default HistoryLayout;
