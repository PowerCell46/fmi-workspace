const PAD_LENGTH = 2;

function pad(value: number): string {
    return String(value).padStart(PAD_LENGTH, '0');
}

// The value format of <input type="datetime-local">, in the user's local time.
export function toDateTimeLocalValue(date: Date): string {
    const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;

    return `${day}T${time}`;
}

const MS_PER_MINUTE = 60_000;

const MINUTES_PER_HOUR = 60;

const HOURS_PER_DAY = 24;

export function formatTimeAgo(date: Date): string {
    const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / MS_PER_MINUTE));

    if (minutes < MINUTES_PER_HOUR) {
        return `${minutes} min ago`;
    }

    const hours = Math.floor(minutes / MINUTES_PER_HOUR);

    if (hours < HOURS_PER_DAY) {
        return `${hours} h ago`;
    }

    return `${Math.floor(hours / HOURS_PER_DAY)} d ago`;
}

export function formatDateTime(date: Date): string {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(date);
}

const MS_PER_SECOND = 1000;

const SECONDS_PER_MINUTE = 60;

export function formatReportAge(date: Date, now: number): string {
    const seconds = Math.max(0, Math.round((now - date.getTime()) / MS_PER_SECOND));

    if (seconds < SECONDS_PER_MINUTE) {
        return `${seconds} s ago`;
    }

    return formatTimeAgo(date);
}
