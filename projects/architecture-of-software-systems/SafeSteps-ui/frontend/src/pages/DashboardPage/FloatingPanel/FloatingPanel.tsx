import type { ReactNode } from 'react';
import './FloatingPanel.css';

interface FloatingPanelProps {
    children: ReactNode;
    label?: string;
}

function FloatingPanel({ children, label }: FloatingPanelProps) {
    return (
        <section className="floating-panel" aria-label={label}>
            {children}
        </section>
    );
}

export default FloatingPanel;
