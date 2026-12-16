import { describe, expect, it } from "vitest";
import {
  canManageClinicProfile,
  canManageClinicRegistration,
  canManageClinicStaff,
  canTransition,
  canViewClinicAppointments,
  canViewClinicAudit,
  canWriteClinicalRecord,
  isConsentCurrent,
  vetRecordVisibility,
  type Actor,
} from "@/server/permissions";

const CLINIC_A = "clinic-a";
const CLINIC_B = "clinic-b";

const actor = (platformRole: Actor["platformRole"], memberships: Actor["memberships"] = []): Actor => ({
  userId: "u1",
  platformRole,
  memberships,
});

const platformAdmin = actor("PLATFORM_ADMIN");
const owner = actor("PET_OWNER");
const vetA = actor("CLINIC_STAFF", [{ clinicId: CLINIC_A, roles: ["VET"] }]);
const assistantA = actor("CLINIC_STAFF", [{ clinicId: CLINIC_A, roles: ["ASSISTANT"] }]);
const adminA = actor("CLINIC_STAFF", [{ clinicId: CLINIC_A, roles: ["CLINIC_ADMIN"] }]);

describe("clinic administration", () => {
  it("only platform admins register clinics", () => {
    expect(canManageClinicRegistration(platformAdmin)).toBe(true);
    expect(canManageClinicRegistration(adminA)).toBe(false);
    expect(canManageClinicRegistration(owner)).toBe(false);
  });

  it("clinic admins manage only their own clinic", () => {
    expect(canManageClinicProfile(adminA, CLINIC_A)).toBe(true);
    expect(canManageClinicProfile(adminA, CLINIC_B)).toBe(false);
    expect(canManageClinicStaff(adminA, CLINIC_A)).toBe(true);
    expect(canManageClinicStaff(vetA, CLINIC_A)).toBe(false);
    expect(canViewClinicAudit(adminA, CLINIC_A)).toBe(true);
    expect(canViewClinicAudit(assistantA, CLINIC_A)).toBe(false);
  });
});

describe("appointments", () => {
  it("staff see appointments only at clinics they work at", () => {
    expect(canViewClinicAppointments(assistantA, CLINIC_A)).toBe(true);
    expect(canViewClinicAppointments(assistantA, CLINIC_B)).toBe(false);
    expect(canViewClinicAppointments(owner, CLINIC_A)).toBe(false);
  });

  it("allows only the defined status transitions", () => {
    expect(canTransition("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransition("PENDING", "CANCELLED")).toBe(true);
    expect(canTransition("PENDING", "COMPLETED")).toBe(false);
    expect(canTransition("CONFIRMED", "COMPLETED")).toBe(true);
    expect(canTransition("CONFIRMED", "NO_SHOW")).toBe(true);
    expect(canTransition("COMPLETED", "CANCELLED")).toBe(false);
    expect(canTransition("CANCELLED", "CONFIRMED")).toBe(false);
  });
});

describe("clinical records", () => {
  it("only vets of the clinic write clinical records", () => {
    expect(canWriteClinicalRecord(vetA, CLINIC_A)).toBe(true);
    expect(canWriteClinicalRecord(vetA, CLINIC_B)).toBe(false);
    expect(canWriteClinicalRecord(assistantA, CLINIC_A)).toBe(false);
    expect(canWriteClinicalRecord(adminA, CLINIC_A)).toBe(false);
    expect(canWriteClinicalRecord(platformAdmin, CLINIC_A)).toBe(false);
  });

  it("a vet sees own-clinic records for a linked pet, but no other clinic's records without consent", () => {
    expect(vetRecordVisibility(vetA, CLINIC_A, { linkedToClinic: true, consent: null })).toEqual({
      allowed: true,
      ownClinicRecords: true,
      otherClinics: "NONE",
    });
  });

  it("a vet cannot open a pet with no link to the clinic and no consent", () => {
    expect(vetRecordVisibility(vetA, CLINIC_A, { linkedToClinic: false, consent: null }).allowed).toBe(false);
  });

  it("consent scope controls what is visible from other clinics", () => {
    expect(vetRecordVisibility(vetA, CLINIC_A, { linkedToClinic: false, consent: { scope: "FULL_HISTORY" } }).otherClinics).toBe("FULL");
    expect(
      vetRecordVisibility(vetA, CLINIC_A, { linkedToClinic: true, consent: { scope: "VACCINATIONS_ONLY" } }).otherClinics,
    ).toBe("VACCINATIONS");
  });

  it("assistants, clinic admins and vets of another clinic never see clinical records", () => {
    const pet = { linkedToClinic: true, consent: { scope: "FULL_HISTORY" as const } };
    expect(vetRecordVisibility(assistantA, CLINIC_A, pet).allowed).toBe(false);
    expect(vetRecordVisibility(adminA, CLINIC_A, pet).allowed).toBe(false);
    expect(vetRecordVisibility(vetA, CLINIC_B, pet).allowed).toBe(false);
    expect(vetRecordVisibility(platformAdmin, CLINIC_A, pet).allowed).toBe(false);
  });
});

describe("consent validity", () => {
  const now = new Date("2027-01-10T00:00:00Z");
  it("is current when active and not expired", () => {
    expect(isConsentCurrent({ status: "ACTIVE", expiresAt: null }, now)).toBe(true);
    expect(isConsentCurrent({ status: "ACTIVE", expiresAt: new Date("2027-02-01") }, now)).toBe(true);
  });
  it("stops counting once withdrawn or expired", () => {
    expect(isConsentCurrent({ status: "WITHDRAWN", expiresAt: null }, now)).toBe(false);
    expect(isConsentCurrent({ status: "ACTIVE", expiresAt: new Date("2027-01-01") }, now)).toBe(false);
  });
});
