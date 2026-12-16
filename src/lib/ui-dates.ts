/**
 * Small date helpers used only for display (no database access).
 * Dates are "YYYY-MM-DD" strings in Sri Lanka local time, as elsewhere in the app.
 */

/** Moves a "YYYY-MM-DD" date by a number of days. */
export function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "Monday, 11 January 2027" for a "YYYY-MM-DD" date. */
export function longDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00Z`));
}

export type DueState = "OVERDUE" | "DUE_SOON" | "SCHEDULED";

/**
 * The next due date of each vaccine for one pet, for display.
 * Only the most recent dose of each vaccine counts, because a later dose
 * replaces the earlier dose's due date. Results are sorted by due date.
 * `today` is the Sri Lanka local date; date-only values are stored at UTC midnight.
 */
export function dueVaccines<T extends { vaccineName: string; administeredOn: Date; nextDueOn: Date | null }>(
  rows: T[],
  today: string,
  soonDays = 30,
): (T & { state: DueState })[] {
  const latest = new Map<string, T>();
  for (const row of rows) {
    const key = row.vaccineName.trim().toLowerCase();
    const seen = latest.get(key);
    if (!seen || row.administeredOn > seen.administeredOn) latest.set(key, row);
  }
  const soon = shiftDate(today, soonDays);
  return [...latest.values()]
    .filter((r): r is T & { nextDueOn: Date } => r.nextDueOn !== null)
    .map((r) => {
      const due = r.nextDueOn.toISOString().slice(0, 10);
      const state: DueState = due < today ? "OVERDUE" : due <= soon ? "DUE_SOON" : "SCHEDULED";
      return { ...r, state };
    })
    .sort((a, b) => a.nextDueOn!.getTime() - b.nextDueOn!.getTime());
}
