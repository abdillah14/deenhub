/** Returns today's date as "YYYY-MM-DD" */
export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Returns the last N days as "YYYY-MM-DD" strings, oldest first */
export function lastNDays(n: number): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

/** Format "YYYY-MM-DD" → short day label e.g. "Mon" */
export function shortDayLabel(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

/** Format "YYYY-MM-DD" → day number e.g. "24" */
export function dayNumber(dateStr: string): string {
  return String(new Date(dateStr + "T12:00:00").getDate());
}

/** Format "YYYY-MM-DD" → readable e.g. "Saturday, 24 October" */
export function readableDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
