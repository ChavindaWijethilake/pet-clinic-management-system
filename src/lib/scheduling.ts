/**
 * Appointment slot calculation.
 *
 * Clinics store weekly opening hours as "HH:MM" in Sri Lanka time (UTC+05:30,
 * no daylight saving), so a fixed offset is sufficient. All Date objects
 * returned here are real instants (stored as UTC in the database).
 */

export const SRI_LANKA_OFFSET_MINUTES = 330;

export interface OpeningHours {
  dayOfWeek: number; // 0 = Sunday ... 6 = Saturday
  opensAt: string; // "HH:MM"
  closesAt: string; // "HH:MM"
}

export interface Slot {
  startsAt: Date;
  endsAt: Date;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseTime(value: string): number {
  const match = TIME_PATTERN.exec(value);
  if (!match) throw new Error(`Invalid time "${value}"`);
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Converts a local Sri Lanka date ("YYYY-MM-DD") and minutes after midnight into an instant. */
export function localToInstant(date: string, minutesAfterMidnight: number): Date {
  if (!DATE_PATTERN.test(date)) throw new Error(`Invalid date "${date}"`);
  const [year, month, day] = date.split("-").map(Number);
  const utcMinutes = minutesAfterMidnight - SRI_LANKA_OFFSET_MINUTES;
  return new Date(Date.UTC(year, month - 1, day, 0, utcMinutes));
}

/** Day of week (0-6) of a local date string. */
export function localDayOfWeek(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Today's date in Sri Lanka as "YYYY-MM-DD". */
export function todayInSriLanka(now: Date = new Date()): string {
  const local = new Date(now.getTime() + SRI_LANKA_OFFSET_MINUTES * 60_000);
  return local.toISOString().slice(0, 10);
}

/** Formats an instant as local Sri Lanka "HH:MM". */
export function formatLocalTime(instant: Date): string {
  const local = new Date(instant.getTime() + SRI_LANKA_OFFSET_MINUTES * 60_000);
  return local.toISOString().slice(11, 16);
}

/**
 * Generates the bookable slots for one local date.
 * Slots that have already started, or that overlap a taken slot, are left out.
 */
export function generateSlots(params: {
  date: string;
  openingHours: OpeningHours[];
  slotMinutes: number;
  taken: Slot[];
  now?: Date;
}): Slot[] {
  const { date, openingHours, slotMinutes, taken, now = new Date() } = params;
  if (slotMinutes <= 0) throw new Error("Slot length must be positive");

  const hours = openingHours.find((h) => h.dayOfWeek === localDayOfWeek(date));
  if (!hours) return []; // closed that day

  const open = parseTime(hours.opensAt);
  const close = parseTime(hours.closesAt);
  const slots: Slot[] = [];

  for (let start = open; start + slotMinutes <= close; start += slotMinutes) {
    const slot = {
      startsAt: localToInstant(date, start),
      endsAt: localToInstant(date, start + slotMinutes),
    };
    if (slot.startsAt <= now) continue;
    if (taken.some((t) => overlaps(slot, t))) continue;
    slots.push(slot);
  }
  return slots;
}

export function overlaps(a: Slot, b: Slot): boolean {
  return a.startsAt < b.endsAt && b.startsAt < a.endsAt;
}

/** Checks that a requested start time is exactly one of the clinic's slot boundaries. */
export function isValidSlotStart(params: {
  startsAt: Date;
  openingHours: OpeningHours[];
  slotMinutes: number;
}): boolean {
  const { startsAt, openingHours, slotMinutes } = params;
  const local = new Date(startsAt.getTime() + SRI_LANKA_OFFSET_MINUTES * 60_000);
  const date = local.toISOString().slice(0, 10);
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  const hours = openingHours.find((h) => h.dayOfWeek === localDayOfWeek(date));
  if (!hours) return false;
  const open = parseTime(hours.opensAt);
  const close = parseTime(hours.closesAt);
  return (
    startsAt.getUTCSeconds() === 0 &&
    startsAt.getUTCMilliseconds() === 0 &&
    minutes >= open &&
    minutes + slotMinutes <= close &&
    (minutes - open) % slotMinutes === 0
  );
}

/** Tomorrow's date in Sri Lanka as "YYYY-MM-DD". */
export function tomorrowInSriLanka(now: Date = new Date()): string {
  return todayInSriLanka(new Date(now.getTime() + 86_400_000));
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export type OpenStatus = { open: boolean; text: string };

/** Whether a clinic is open right now in Sri Lanka, and when that changes. */
export function openStatus(
  openingHours: { dayOfWeek: number; opensAt: string; closesAt: string }[],
  now: Date = new Date(),
): OpenStatus {
  const local = new Date(now.getTime() + SRI_LANKA_OFFSET_MINUTES * 60_000);
  const day = local.getUTCDay();
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  const byDay = new Map(openingHours.map((h) => [h.dayOfWeek, h]));

  const today = byDay.get(day);
  if (today) {
    if (minutes >= parseTime(today.opensAt) && minutes < parseTime(today.closesAt)) {
      return { open: true, text: `Open now, until ${today.closesAt}` };
    }
    if (minutes < parseTime(today.opensAt)) return { open: false, text: `Closed, opens today at ${today.opensAt}` };
  }
  for (let ahead = 1; ahead <= 7; ahead++) {
    const next = byDay.get((day + ahead) % 7);
    if (next) {
      const when = ahead === 1 ? "tomorrow" : DAY_NAMES[(day + ahead) % 7];
      return { open: false, text: `Closed, opens ${when} at ${next.opensAt}` };
    }
  }
  return { open: false, text: "Opening hours not published" };
}
