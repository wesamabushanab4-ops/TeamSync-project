export function isFuture(date: string | Date) {
    return new Date(date).getTime() > Date.now();
}

// ISO string -> value for <input type="datetime-local"> in local time ("2026-10-25T14:30")
export function toLocalInput(iso: string | Date) {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
