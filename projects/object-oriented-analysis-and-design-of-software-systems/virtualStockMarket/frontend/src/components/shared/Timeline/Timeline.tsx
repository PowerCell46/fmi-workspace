import { dayKey, formatDayLabel, formatTime } from '../../../utils/format';
import './Timeline.css';

export interface TimelineEntry {
    id: string;
    occurredAt: string;
    verb: string;
    ticker: string;
    detail: string;
    amount: string;
    currency: string;
}

interface TimelineProps {
    entries: TimelineEntry[];
    firstFreshIndex: number;
}

const STAGGER_MS = 35;

const MAX_STAGGER_STEPS = 10;

function isNewDay(entries: TimelineEntry[], index: number): boolean {
    return index === 0 || dayKey(entries[index - 1].occurredAt) !== dayKey(entries[index].occurredAt);
}

function staggerDelay(index: number, firstFreshIndex: number): string {
    const step = Math.min(index - firstFreshIndex, MAX_STAGGER_STEPS - 1);

    return `${Math.max(step, 0) * STAGGER_MS}ms`;
}

function Timeline({ entries, firstFreshIndex }: TimelineProps) {
    return (
        <ol className="timeline">
            {entries.map((entry, index) => {
                const isFresh = index >= firstFreshIndex;
                const animationDelay = staggerDelay(index, firstFreshIndex);

                return (
                    <li
                        key={entry.id}
                        className="timeline-row"
                    >
                        {isNewDay(entries, index) && (
                            <p
                                className="timeline-day"
                                data-first={index === 0}
                                data-fresh={isFresh}
                                style={{ animationDelay }}
                            >
                                {formatDayLabel(entry.occurredAt)}
                            </p>
                        )}
                        <div
                            className="timeline-item"
                            data-fresh={isFresh}
                            style={{ animationDelay }}
                        >
                            <time
                                className="timeline-time"
                                dateTime={entry.occurredAt}
                            >
                                {formatTime(entry.occurredAt)}
                            </time>
                            <span
                                className="timeline-node"
                                aria-hidden="true"
                            />
                            <div className="timeline-card">
                                <div className="timeline-card-main">
                                    <p className="timeline-card-title">
                                        <span className="timeline-card-verb">{entry.verb}</span>
                                        {' '}
                                        <span className="timeline-card-ticker">{entry.ticker}</span>
                                    </p>
                                    <p className="timeline-card-detail">{entry.detail}</p>
                                </div>
                                <div className="timeline-card-side">
                                    <p className="timeline-card-amount">{entry.amount}</p>
                                    <p className="timeline-card-currency">{entry.currency}</p>
                                </div>
                            </div>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

export default Timeline;
