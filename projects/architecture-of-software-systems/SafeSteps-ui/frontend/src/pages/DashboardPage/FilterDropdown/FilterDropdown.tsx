import { useEffect, useRef, useState, type ReactNode } from 'react';
import './FilterDropdown.css';

interface FilterDropdownProps {
    label: string;
    summary: string | null;
    children: ReactNode;
}

function FilterDropdown({ label, summary, children }: FilterDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        function handlePointerDown(event: PointerEvent) {
            if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
                setIsOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        }

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    return (
        <div className="filter-dropdown" ref={containerRef}>
            <button
                type="button"
                className="filter-dropdown-button"
                data-active={summary !== null}
                aria-expanded={isOpen}
                onClick={() => setIsOpen((wasOpen) => !wasOpen)}
            >
                {label}
                {summary && <span className="filter-dropdown-summary">{summary}</span>}
                <span className="filter-dropdown-chevron" aria-hidden="true" />
            </button>
            {isOpen && <div className="filter-dropdown-popover">{children}</div>}
        </div>
    );
}

export default FilterDropdown;
