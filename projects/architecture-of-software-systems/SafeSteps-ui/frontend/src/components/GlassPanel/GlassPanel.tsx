import type { ReactNode } from 'react';
import './GlassPanel.css';

interface GlassPanelProps {
    children: ReactNode;
    isWide?: boolean;
}

function GlassPanel({ children, isWide = false }: GlassPanelProps) {
    return (
        <div className={isWide ? 'glass-panel glass-panel-wide' : 'glass-panel'}>
            {children}
        </div>
    );
}

export default GlassPanel;
