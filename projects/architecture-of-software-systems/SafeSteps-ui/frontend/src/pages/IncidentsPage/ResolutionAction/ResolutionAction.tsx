import { useEffect, useState } from 'react';
import './ResolutionAction.css';

const CONFIRMATION_TIMEOUT_MS = 4000;

interface ResolutionActionProps {
    label: string;
    onConfirm: () => void;
}

function ResolutionAction({ label, onConfirm }: ResolutionActionProps) {
    const [isConfirming, setIsConfirming] = useState(false);

    useEffect(() => {
        let timeoutId: number | undefined;

        if (isConfirming) {
            timeoutId = window.setTimeout(
                () => setIsConfirming(false),
                CONFIRMATION_TIMEOUT_MS,
            );
        }

        return () => window.clearTimeout(timeoutId);
    }, [isConfirming]);

    function handleActionClick() {
        if (isConfirming) {
            onConfirm();

        } else {
            setIsConfirming(true);
        }
    }

    return (
        <>
            <button
                type="button"
                className="resolution-action-button"
                data-confirming={isConfirming}
                onClick={handleActionClick}
            >
                {isConfirming ? 'Confirm?' : label}
            </button>
            {isConfirming && (
                <button
                    type="button"
                    className="resolution-action-cancel"
                    aria-label="Cancel"
                    onClick={() => setIsConfirming(false)}
                >
                    ✕
                </button>
            )}
        </>
    );
}

export default ResolutionAction;
