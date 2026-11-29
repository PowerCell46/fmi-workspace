import './TimelinePlaceholders.css';

const PLACEHOLDER_IDS = ['first', 'second', 'third'];

function TimelinePlaceholders() {
    return (
        <ul
            className="timeline-placeholders"
            aria-busy="true"
            aria-label="Loading"
        >
            {PLACEHOLDER_IDS.map((placeholderId) => (
                <li
                    key={placeholderId}
                    className="timeline-placeholders-item"
                />
            ))}
        </ul>
    );
}

export default TimelinePlaceholders;
