import './LoadMoreButton.css';

interface LoadMoreButtonProps {
    label: string;
    isLoading: boolean;
    onClick: () => void;
}

function LoadMoreButton({ label, isLoading, onClick }: LoadMoreButtonProps) {
    return (
        <button
            type="button"
            className="load-more-button"
            disabled={isLoading}
            aria-busy={isLoading}
            onClick={onClick}
        >
            <span
                key={isLoading ? 'loading' : 'idle'}
                className="load-more-button-label"
            >
                {isLoading ? 'Loading…' : label}
            </span>
        </button>
    );
}

export default LoadMoreButton;
