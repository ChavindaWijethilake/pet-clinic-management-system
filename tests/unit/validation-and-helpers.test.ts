import { describe, expect, it } from "vitest";
import {
  bookAppointmentSchema,
  fieldErrors,
  grantConsentSchema,
  openingHoursSchema,
  petSchema,
  registerSchema,
  vaccinationSchema,
} from "@/lib/validation";
import { safeRedirectPath } from "@/lib/action-state";
import { buildDogChecklist, checklistProgress } from "@/lib/dog-registration";
import { buildSummaryPrompt } from "@/server/ai/prompts";
import { currentDueDoses } from "@/server/dal/health-records";
import { takeRateLimit } from "@/server/ai/service";
import { ageFrom } from "@/lib/format";

describe("validation", () => {
  it("rejects weak or mismatched passwords at registration", () => {
    const base = { name: "Test", email: "t@example.com" };
    expect(registerSchema.safeParse({ ...base, password: "short1", confirmPassword: "short1" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "lettersonly", confirmPassword: "lettersonly" }).success).toBe(false);
    const mismatch = registerSchema.safeParse({ ...base, password: "Password1", confirmPassword: "Password2" });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) expect(fieldErrors(mismatch.error).confirmPassword).toBe("Passwords do not match");
    expect(registerSchema.safeParse({ ...base, password: "Password1", confirmPassword: "Password1" }).success).toBe(true);
  });

  it("normalises email addresses", () => {
    const r = registerSchema.parse({ name: "T", email: "  Owner@Example.COM ", password: "Password1", confirmPassword: "Password1" });
    expect(r.email).toBe("owner@example.com");
  });

  it("validates pet profiles", () => {
    expect(petSchema.safeParse({ name: "", species: "DOG" }).success).toBe(false);
    expect(petSchema.safeParse({ name: "Max", species: "DRAGON" }).success).toBe(false);
    expect(petSchema.safeParse({ name: "Max", species: "DOG", dateOfBirth: "2999-01-01" }).success).toBe(false);
    const ok = petSchema.parse({ name: "Max", species: "DOG", breed: "", weightKg: "12.5" });
    expect(ok.breed).toBeUndefined();
    expect(ok.weightKg).toBe(12.5);
  });

  it("treats an empty number field as not given, not as zero", () => {
    const r = petSchema.safeParse({ name: "Max", species: "DOG", weightKg: "" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.weightKg).toBeUndefined();
    expect(petSchema.safeParse({ name: "Max", species: "DOG", weightKg: "0" }).success).toBe(false);
  });

  it("requires a reason and valid ids when booking", () => {
    const r = bookAppointmentSchema.safeParse({ petId: "x", clinicId: "y", startsAt: "", reason: "" });
    expect(r.success).toBe(false);
    if (!r.success) expect(Object.keys(fieldErrors(r.error)).sort()).toEqual(["clinicId", "petId", "reason", "startsAt"]);
  });

  it("checks vaccination due dates come after the date given", () => {
    const base = { petId: "00000000-0000-4000-8000-000000000001", vaccineName: "Rabies", administeredOn: "2026-01-10" };
    expect(vaccinationSchema.safeParse({ ...base, nextDueOn: "2025-12-01" }).success).toBe(false);
    expect(vaccinationSchema.safeParse({ ...base, nextDueOn: "2027-01-10" }).success).toBe(true);
  });

  it("rejects past consent expiry dates", () => {
    const base = { petId: "00000000-0000-4000-8000-000000000001", clinicId: "00000000-0000-4000-8000-000000000002" };
    expect(grantConsentSchema.safeParse({ ...base, expiresOn: "2020-01-01" }).success).toBe(false);
    expect(grantConsentSchema.parse({ ...base, expiresOn: "" }).scope).toBe("FULL_HISTORY");
  });

  it("rejects opening hours that close before they open, or repeat a day", () => {
    expect(openingHoursSchema.safeParse([{ dayOfWeek: 1, opensAt: "17:00", closesAt: "09:00" }]).success).toBe(false);
    expect(
      openingHoursSchema.safeParse([
        { dayOfWeek: 1, opensAt: "09:00", closesAt: "12:00" },
        { dayOfWeek: 1, opensAt: "13:00", closesAt: "17:00" },
      ]).success,
    ).toBe(false);
  });
});

describe("safe redirects", () => {
  it("only allows paths on this site", () => {
    expect(safeRedirectPath("/owner/pets")).toBe("/owner/pets");
    expect(safeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("//evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("/\\evil.example")).toBe("/dashboard");
    expect(safeRedirectPath(undefined)).toBe("/dashboard");
  });
});

describe("vaccination reminders", () => {
  it("uses only the most recent dose of each vaccine per pet", () => {
    const rows = [
      { id: "old", vaccineName: "Rabies", administeredOn: new Date("2025-01-01"), nextDueOn: new Date("2026-01-01"), pet: { id: "p1" } },
      { id: "new", vaccineName: "rabies", administeredOn: new Date("2026-01-02"), nextDueOn: new Date("2027-01-02"), pet: { id: "p1" } },
      { id: "other-pet", vaccineName: "Rabies", administeredOn: new Date("2025-06-01"), nextDueOn: new Date("2026-06-01"), pet: { id: "p2" } },
      { id: "no-due", vaccineName: "DHPPi", administeredOn: new Date("2025-06-01"), nextDueOn: null, pet: { id: "p1" } },
    ];
    expect(currentDueDoses(rows).map((r) => r.id).sort()).toEqual(["new", "other-pet"]);
  });
});

describe("dog registration preparation", () => {
  const owner = { name: "Demo Owner", email: "o@example.com", phoneNumber: "+94 70 000 0001" };
  const dog = { name: "Max", breed: "Labrador", sex: "MALE", dateOfBirth: new Date("2021-01-01"), colour: "Yellow", microchipNumber: null };
  const today = new Date("2027-01-10");

  it("is ready when required details and a current rabies record exist (microchip optional)", () => {
    const items = buildDogChecklist({
      owner,
      dog,
      rabies: [{ administeredOn: new Date("2026-06-01"), nextDueOn: new Date("2027-06-01"), clinicName: "Demo Clinic" }],
      today,
    });
    expect(checklistProgress(items).ready).toBe(true);
  });

  it("flags missing details and an overdue rabies dose", () => {
    const items = buildDogChecklist({
      owner: { ...owner, phoneNumber: null },
      dog,
      rabies: [{ administeredOn: new Date("2025-01-01"), nextDueOn: new Date("2026-01-01"), clinicName: "Demo Clinic" }],
      today,
    });
    expect(items.find((i) => i.key === "ownerPhone")?.status).toBe("MISSING");
    expect(items.find((i) => i.key === "rabies")?.status).toBe("ATTENTION");
    expect(checklistProgress(items).ready).toBe(false);
  });
});

describe("AI summary prompt", () => {
  it("includes clinical facts but no identifying details", () => {
    const prompt = buildSummaryPrompt({
      today: "2027-01-10",
      pet: { species: "Dog", breed: "Labrador", sex: "Male", ageText: "5 years", weightKg: 30 },
      consultations: [
        {
          date: "2026-12-01",
          clinic: "Demo Clinic",
          presentingComplaint: "Limping",
          observations: "Mild lameness",
          assessment: null,
          treatment: "Rest",
          medicationNotes: null,
          followUpNotes: null,
          weightKg: 30,
          temperatureC: 38.5,
        },
      ],
      vaccinations: [{ vaccineName: "Rabies", administeredOn: "2026-01-01", nextDueOn: "2027-01-01", clinic: "Demo Clinic", notes: null }],
    });
    expect(prompt).toContain("Limping");
    expect(prompt).toContain("Rabies");
    expect(prompt).toContain("2026-12-01");
    // The input type has no owner, contact or pet-name fields, so none can leak.
    expect(prompt).not.toMatch(/owner|phone|email|@/i);
  });
});

describe("AI rate limit", () => {
  it("allows 20 requests per hour per user", () => {
    const now = 1_000_000;
    for (let i = 0; i < 20; i++) expect(takeRateLimit("rate-user", now)).toBe(true);
    expect(takeRateLimit("rate-user", now)).toBe(false);
    expect(takeRateLimit("other-user", now)).toBe(true);
    expect(takeRateLimit("rate-user", now + 60 * 60 * 1000 + 1)).toBe(true);
  });
});

describe("formatting", () => {
  it("describes pet age in months then years", () => {
    const now = new Date("2027-01-10");
    expect(ageFrom(new Date("2026-08-01"), now)).toBe("5 months");
    expect(ageFrom(new Date("2024-01-01"), now)).toBe("3 years");
    expect(ageFrom(null, now)).toBe("Age unknown");
  });
});
