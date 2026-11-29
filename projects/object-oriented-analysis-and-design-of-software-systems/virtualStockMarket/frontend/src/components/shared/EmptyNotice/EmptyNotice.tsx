import type { ReactNode } from 'react';
import './EmptyNotice.css';

export type EmptyNoticeVariant = 'plain' | 'boxed';

interface EmptyNoticeProps {
    title: string;
    hint: string;
    variant: EmptyNoticeVariant;
    children?: ReactNode;
}

function EmptyNotice({ title, hint, variant, children }: EmptyNoticeProps) {
    return (
        <div
            className="empty-notice"
            data-variant={variant}
        >
            <p className="empty-notice-title">{title}</p>
            <p className="empty-notice-hint">{hint}</p>
            {children}
        </div>
    );
}

export default EmptyNotice;
