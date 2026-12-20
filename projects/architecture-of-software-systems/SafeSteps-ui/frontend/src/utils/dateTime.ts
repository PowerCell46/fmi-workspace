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
