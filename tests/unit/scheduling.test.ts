import { describe, expect, it } from "vitest";
import {
  formatLocalTime,
  generateSlots,
  isValidSlotStart,
  localDayOfWeek,
  localToInstant,
  overlaps,
  openStatus,
  todayInSriLanka,
} from "@/lib/scheduling";

// 2027-01-11 is a Monday.
const MONDAY = "2027-01-11";
const hours = [{ dayOfWeek: 1, opensAt: "09:00", closesAt: "11:00" }];
const BEFORE = new Date("2027-01-01T00:00:00Z");

describe("time zone conversion", () => {
  it("converts Sri Lanka local time to UTC (UTC+05:30)", () => {
    expect(localToInstant(MONDAY, 9 * 60).toISOString()).toBe("2027-01-11T03:30:00.000Z");
    expect(formatLocalTime(new Date("2027-01-11T03:30:00Z"))).toBe("09:00");
  });

  it("works out the local day of week and today's local date", () => {
    expect(localDayOfWeek(MONDAY)).toBe(1);
    // 20:00 UTC is already the next day in Sri Lanka.
    expect(todayInSriLanka(new Date("2027-01-10T20:00:00Z"))).toBe("2027-01-11");
  });
});

describe("generateSlots", () => {
  it("creates back-to-back slots inside opening hours", () => {
    const slots = generateSlots({ date: MONDAY, openingHours: hours, slotMinutes: 30, taken: [], now: BEFORE });
    expect(slots.map((s) => formatLocalTime(s.startsAt))).toEqual(["09:00", "09:30", "10:00", "10:30"]);
  });

  it("returns nothing on a closed day", () => {
    expect(generateSlots({ date: "2027-01-10", openingHours: hours, slotMinutes: 30, taken: [], now: BEFORE })).toEqual([]);
  });

  it("leaves out taken and past slots", () => {
    const taken = [{ startsAt: localToInstant(MONDAY, 9 * 60 + 30), endsAt: localToInstant(MONDAY, 10 * 60) }];
    const now = localToInstant(MONDAY, 9 * 60 + 10);
    const slots = generateSlots({ date: MONDAY, openingHours: hours, slotMinutes: 30, taken, now });
    expect(slots.map((s) => formatLocalTime(s.startsAt))).toEqual(["10:00", "10:30"]);
  });

  it("does not offer a slot that would run past closing time", () => {
    const slots = generateSlots({ date: MONDAY, openingHours: hours, slotMinutes: 45, taken: [], now: BEFORE });
    expect(slots.map((s) => formatLocalTime(s.startsAt))).toEqual(["09:00", "09:45"]);
  });
});

describe("slot validation", () => {
  it("accepts only exact slot boundaries within opening hours", () => {
    const check = (local: number) =>
      isValidSlotStart({ startsAt: localToInstant(MONDAY, local), openingHours: hours, slotMinutes: 30 });
    expect(check(9 * 60)).toBe(true);
    expect(check(10 * 60 + 30)).toBe(true);
    expect(check(9 * 60 + 15)).toBe(false); // not on a boundary
    expect(check(11 * 60)).toBe(false); // would end after closing
    expect(check(8 * 60 + 30)).toBe(false); // before opening
  });

  it("detects overlapping time ranges but not touching ones", () => {
    const a = { startsAt: new Date(0), endsAt: new Date(30) };
    expect(overlaps(a, { startsAt: new Date(15), endsAt: new Date(45) })).toBe(true);
    expect(overlaps(a, { startsAt: new Date(30), endsAt: new Date(60) })).toBe(false);
  });
});

describe("openStatus", () => {
  const week = [
    { dayOfWeek: 1, opensAt: "08:30", closesAt: "17:00" },
    { dayOfWeek: 6, opensAt: "09:00", closesAt: "13:00" },
  ];
  // Times are given in UTC; Sri Lanka is UTC+05:30.
  it("is open during opening hours", () => {
    expect(openStatus(week, new Date("2027-01-11T05:00:00Z"))).toEqual({ open: true, text: "Open now, until 17:00" });
  });
  it("says when it opens later the same day", () => {
    expect(openStatus(week, new Date("2027-01-11T02:00:00Z")).text).toBe("Closed, opens today at 08:30");
  });
  it("finds the next opening day, naming tomorrow specially", () => {
    expect(openStatus(week, new Date("2027-01-11T12:00:00Z")).text).toBe("Closed, opens Sat at 09:00");
    expect(openStatus(week, new Date("2027-01-15T12:00:00Z")).text).toBe("Closed, opens tomorrow at 09:00");
  });
  it("handles clinics without published hours", () => {
    expect(openStatus([], new Date()).text).toBe("Opening hours not published");
  });
});
