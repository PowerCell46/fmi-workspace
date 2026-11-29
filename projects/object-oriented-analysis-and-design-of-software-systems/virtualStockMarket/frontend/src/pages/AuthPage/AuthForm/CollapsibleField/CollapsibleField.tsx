import type { ReactNode } from 'react';
import './CollapsibleField.css';

interface CollapsibleFieldProps {
    isOpen: boolean;
    children: ReactNode;
}

function CollapsibleField({ isOpen, children }: CollapsibleFieldProps) {
    return (
        <div
            className="collapsible-field"
            data-open={isOpen}
            inert={!isOpen}
        >
            <div className="collapsible-field-inner">{children}</div>
        </div>
    );
}

export default CollapsibleField;
