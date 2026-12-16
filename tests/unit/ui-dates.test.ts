import { describe, expect, it } from "vitest";
import { dueVaccines, longDate, shiftDate } from "@/lib/ui-dates";

const dose = (vaccineName: string, given: string, due: string | null) => ({
  vaccineName,
  administeredOn: new Date(`${given}T00:00:00Z`),
  nextDueOn: due ? new Date(`${due}T00:00:00Z`) : null,
});

describe("shiftDate", () => {
  it("moves across month and year boundaries", () => {
    expect(shiftDate("2027-01-31", 1)).toBe("2027-02-01");
    expect(shiftDate("2027-01-01", -1)).toBe("2026-12-31");
    expect(shiftDate("2028-02-28", 1)).toBe("2028-02-29"); // leap year
  });
});

describe("longDate", () => {
  it("formats a local date in words without shifting the day", () => {
    expect(longDate("2027-01-11")).toBe("Monday, 11 January 2027");
  });
});

describe("dueVaccines", () => {
  const today = "2027-01-11";

  it("uses only the latest dose of each vaccine (name compared case-insensitively)", () => {
    const rows = [dose("Rabies", "2025-01-01", "2026-01-01"), dose("rabies ", "2026-01-05", "2027-01-05")];
    const result = dueVaccines(rows, today);
    expect(result).toHaveLength(1);
    expect(result[0].administeredOn.toISOString()).toContain("2026-01-05");
  });

  it("classifies overdue, due within 30 days and later", () => {
    const rows = [
      dose("Rabies", "2026-01-01", "2027-01-10"), // yesterday
      dose("DHPPi", "2026-02-01", "2027-02-10"), // within 30 days
      dose("Leptospirosis", "2026-06-01", "2027-06-01"),
    ];
    expect(dueVaccines(rows, today).map((r) => [r.vaccineName, r.state])).toEqual([
      ["Rabies", "OVERDUE"],
      ["DHPPi", "DUE_SOON"],
      ["Leptospirosis", "SCHEDULED"],
    ]);
  });

  it("treats a dose due today as due soon, not overdue", () => {
    expect(dueVaccines([dose("Rabies", "2026-01-11", today)], today)[0].state).toBe("DUE_SOON");
  });

  it("leaves out vaccines with no next due date", () => {
    expect(dueVaccines([dose("Rabies", "2026-01-01", null)], today)).toEqual([]);
  });
});
