// Calendar days in the learner's own time zone, written "2026-12-26". Review dates are days, not
// times, so a miss at 23:00 is due the next morning.

export function toDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function today(now: Date = new Date()): string {
  return toDay(now);
}

/** The day as a date at noon, which avoids daylight-saving edges. */
export function dayToDate(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(day: string, days: number): string {
  const date = dayToDate(day);
  date.setDate(date.getDate() + days);
  return toDay(date);
}
