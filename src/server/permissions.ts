/**
 * Central permission rules.
 *
 * These functions are pure (no database access) so the rules can be unit tested
 * on their own. The data access layer loads the actor and the resource, then
 * asks these functions whether the action is allowed.
 */

export type PlatformRole = "PLATFORM_ADMIN" | "PET_OWNER" | "CLINIC_STAFF";
export type ClinicRole = "CLINIC_ADMIN" | "VET" | "ASSISTANT";

export interface Membership {
  clinicId: string;
  roles: ClinicRole[];
}

export interface Actor {
  userId: string;
  platformRole: PlatformRole;
  memberships: Membership[];
}

export function isPlatformAdmin(actor: Actor): boolean {
  return actor.platformRole === "PLATFORM_ADMIN";
}

export function rolesAtClinic(actor: Actor, clinicId: string): ClinicRole[] {
  return actor.memberships.find((m) => m.clinicId === clinicId)?.roles ?? [];
}

export function hasClinicRole(actor: Actor, clinicId: string, ...roles: ClinicRole[]): boolean {
  const held = rolesAtClinic(actor, clinicId);
  return roles.some((role) => held.includes(role));
}

export function isStaffAt(actor: Actor, clinicId: string): boolean {
  return rolesAtClinic(actor, clinicId).length > 0;
}

/** Clinic ids where the actor holds at least one of the given roles. */
export function clinicIdsWithRole(actor: Actor, ...roles: ClinicRole[]): string[] {
  return actor.memberships
    .filter((m) => m.roles.some((r) => roles.includes(r)))
    .map((m) => m.clinicId);
}

// --- Clinic administration -------------------------------------------------

export function canManageClinicRegistration(actor: Actor): boolean {
  return isPlatformAdmin(actor);
}

export function canManageClinicProfile(actor: Actor, clinicId: string): boolean {
  return hasClinicRole(actor, clinicId, "CLINIC_ADMIN");
}

export function canManageClinicStaff(actor: Actor, clinicId: string): boolean {
  return hasClinicRole(actor, clinicId, "CLINIC_ADMIN");
}

// --- Pets ------------------------------------------------------------------

export function isPetOwner(actor: Actor, pet: { ownerId: string }): boolean {
  return pet.ownerId === actor.userId;
}

// --- Appointments ----------------------------------------------------------

export function canViewClinicAppointments(actor: Actor, clinicId: string): boolean {
  return isStaffAt(actor, clinicId);
}

/** Confirming, completing or marking no-show is done by clinic staff. */
export function canManageClinicAppointment(actor: Actor, clinicId: string): boolean {
  return hasClinicRole(actor, clinicId, "CLINIC_ADMIN", "ASSISTANT", "VET");
}

// --- Healthcare records ----------------------------------------------------

/** Only veterinary doctors create or edit clinical records, and only at their own clinic. */
export function canWriteClinicalRecord(actor: Actor, clinicId: string): boolean {
  return hasClinicRole(actor, clinicId, "VET");
}

/**
 * Whether a vet may read a pet's healthcare history.
 * - `treatedAtClinicIds`: clinics that hold their own records for the pet.
 * - `consentedClinicIds`: clinics with an active sharing consent from the owner.
 * Clinic administrators and assistants are deliberately not included.
 */
export function canVetViewPetHistory(
  actor: Actor,
  treatedAtClinicIds: string[],
  consentedClinicIds: string[],
): boolean {
  const vetClinics = clinicIdsWithRole(actor, "VET");
  return vetClinics.some(
    (clinicId) => treatedAtClinicIds.includes(clinicId) || consentedClinicIds.includes(clinicId),
  );
}

export type ConsentScope = "FULL_HISTORY" | "VACCINATIONS_ONLY";

export interface RecordVisibility {
  /** May open the pet's health record page at this clinic at all. */
  allowed: boolean;
  /** Records written by this clinic. */
  ownClinicRecords: boolean;
  /** Records written by other clinics: none, vaccinations only, or everything. */
  otherClinics: "NONE" | "VACCINATIONS" | "FULL";
}

/**
 * What a vet working at `clinicId` may see of one pet.
 * - The pet must be linked to the clinic (an appointment or existing records there)
 *   or the owner must have granted this clinic a current consent.
 * - Records from other clinics are visible only through a current consent, and
 *   only within that consent's scope.
 */
export function vetRecordVisibility(
  actor: Actor,
  clinicId: string,
  pet: { linkedToClinic: boolean; consent: { scope: ConsentScope } | null },
): RecordVisibility {
  const none: RecordVisibility = { allowed: false, ownClinicRecords: false, otherClinics: "NONE" };
  if (!hasClinicRole(actor, clinicId, "VET")) return none;
  if (!pet.linkedToClinic && !pet.consent) return none;
  return {
    allowed: true,
    ownClinicRecords: true,
    otherClinics: !pet.consent ? "NONE" : pet.consent.scope === "FULL_HISTORY" ? "FULL" : "VACCINATIONS",
  };
}

/** A consent counts only while ACTIVE and not past its expiry date. */
export function isConsentCurrent(
  consent: { status: string; expiresAt: Date | null },
  now: Date = new Date(),
): boolean {
  return consent.status === "ACTIVE" && (!consent.expiresAt || consent.expiresAt > now);
}

// --- Consent ---------------------------------------------------------------

export function canManageConsent(actor: Actor, pet: { ownerId: string }): boolean {
  return isPetOwner(actor, pet);
}

// --- Audit -----------------------------------------------------------------

export function canViewPlatformAudit(actor: Actor): boolean {
  return isPlatformAdmin(actor);
}

export function canViewClinicAudit(actor: Actor, clinicId: string): boolean {
  return hasClinicRole(actor, clinicId, "CLINIC_ADMIN");
}

// --- Appointment status transitions ----------------------------------------

export type AppointmentStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";

const ALLOWED_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
};

export function canTransition(from: AppointmentStatus, to: AppointmentStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

/** Statuses that occupy a time slot. */
export const ACTIVE_APPOINTMENT_STATUSES: AppointmentStatus[] = ["PENDING", "CONFIRMED"];
