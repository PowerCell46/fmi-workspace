const MS_PER_MINUTE = 60_000;

const MS_PER_HOUR = 3_600_000;

export function isoMinutesAgo(minutesAgo: number): string {
    return new Date(Date.now() - minutesAgo * MS_PER_MINUTE).toISOString();
}

export function isoHoursAgo(hoursAgo: number): string {
    const currentHour = Math.floor(Date.now() / MS_PER_HOUR) * MS_PER_HOUR;

    return new Date(currentHour - hoursAgo * MS_PER_HOUR).toISOString();
}
