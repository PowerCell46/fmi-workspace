import { useEffect, useState } from 'react';
import './CopyableValue.css';

const COPIED_FEEDBACK_MS = 2000;

interface CopyableValueProps {
    text: string;
}

function CopyableValue({ text }: CopyableValueProps) {
    const [isCopied, setIsCopied] = useState(false);

    useEffect(() => {
        let timeoutId: number | undefined;

        if (isCopied) {
            timeoutId = window.setTimeout(
                () => setIsCopied(false),
                COPIED_FEEDBACK_MS,
            );
        }

        return () => window.clearTimeout(timeoutId);
    }, [isCopied]);

    function handleCopyClick() {
        navigator.clipboard.writeText(text)
            .then(() => setIsCopied(true))
            .catch(() => setIsCopied(false));
    }

    return (
        <button
            type="button"
            className="copyable-value"
            data-copied={isCopied}
            title="Click to copy"
            aria-live="polite"
            onClick={handleCopyClick}
        >
            {isCopied ? 'Copied' : text}
        </button>
    );
}

export default CopyableValue;
