import "server-only";
import type { z } from "zod";
import { prisma } from "@/server/db";
import { getActor } from "@/server/auth";
import { audit } from "@/server/audit";
import { auth } from "@/server/auth";
import {
  canManageClinicProfile,
  canManageClinicRegistration,
  canManageClinicStaff,
  isStaffAt,
} from "@/server/permissions";
import type { clinicSchema, clinicServiceSchema, openingHoursSchema, staffMemberSchema } from "@/lib/validation";

type ClinicInput = z.infer<typeof clinicSchema>;

export class ForbiddenError extends Error {
  constructor() {
    super("Not permitted");
  }
}

// ---------------------------------------------------------------------------
// Public discovery (no sign-in needed; only ACTIVE clinics and public fields)
// ---------------------------------------------------------------------------

const publicClinicSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  addressLine: true,
  city: true,
  phoneNumber: true,
  email: true,
  latitude: true,
  longitude: true,
  appointmentSlotMinutes: true,
  services: { where: { isActive: true }, select: { id: true, name: true, description: true }, orderBy: { name: "asc" } },
  openingHours: { select: { dayOfWeek: true, opensAt: true, closesAt: true }, orderBy: { dayOfWeek: "asc" } },
} as const;

export async function searchPublicClinics(params: { q?: string; city?: string; service?: string }) {
  const q = params.q?.trim();
  return prisma.clinic.findMany({
    where: {
      status: "ACTIVE",
      ...(params.city ? { city: { equals: params.city, mode: "insensitive" } } : {}),
      ...(params.service
        ? { services: { some: { isActive: true, name: { contains: params.service, mode: "insensitive" } } } }
        : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { addressLine: { contains: q, mode: "insensitive" } },
              { city: { contains: q, mode: "insensitive" } },
              { services: { some: { name: { contains: q, mode: "insensitive" } } } },
            ],
          }
        : {}),
    },
    select: publicClinicSelect,
    orderBy: { name: "asc" },
  });
}

export async function listPublicCities() {
  const rows = await prisma.clinic.findMany({
    where: { status: "ACTIVE" },
    select: { city: true },
    distinct: ["city"],
    orderBy: { city: "asc" },
  });
  return rows.map((r) => r.city);
}

export async function getPublicClinicBySlug(slug: string) {
  return prisma.clinic.findFirst({ where: { slug, status: "ACTIVE" }, select: publicClinicSelect });
}

export async function getPublicClinicById(id: string) {
  return prisma.clinic.findFirst({ where: { id, status: "ACTIVE" }, select: publicClinicSelect });
}

// ---------------------------------------------------------------------------
// Staff context
// ---------------------------------------------------------------------------

/** Clinics the signed-in user works at, with their roles there. */
export async function listMyClinics() {
  const actor = await getActor();
  const ids = actor.memberships.map((m) => m.clinicId);
  const clinics = await prisma.clinic.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, city: true, status: true },
    orderBy: { name: "asc" },
  });
  return clinics.map((c) => ({
    ...c,
    roles: actor.memberships.find((m) => m.clinicId === c.id)?.roles ?? [],
  }));
}

/** Full clinic details for its own staff. */
export async function getClinicForStaff(clinicId: string) {
  const actor = await getActor();
  if (!isStaffAt(actor, clinicId)) return null;
  return prisma.clinic.findUnique({
    where: { id: clinicId },
    select: { ...publicClinicSelect, status: true, services: { select: { id: true, name: true, description: true, isActive: true }, orderBy: { name: "asc" } } },
  });
}

// ---------------------------------------------------------------------------
// Platform administration
// ---------------------------------------------------------------------------

export async function listAllClinicsForAdmin() {
  const actor = await getActor();
  if (!canManageClinicRegistration(actor)) throw new ForbiddenError();
  return prisma.clinic.findMany({
    select: {
      id: true,
      name: true,
      city: true,
      status: true,
      createdAt: true,
      _count: { select: { staff: true, appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getClinicForAdmin(clinicId: string) {
  const actor = await getActor();
  if (!canManageClinicRegistration(actor)) throw new ForbiddenError();
  return prisma.clinic.findUnique({
    where: { id: clinicId },
    select: {
      ...publicClinicSelect,
      status: true,
      createdAt: true,
      staff: {
        select: { id: true, role: true, status: true, user: { select: { name: true, email: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

/**
 * Registers a clinic and creates its first clinic administrator in one step.
 * The administrator then manages the clinic's own staff.
 */
export async function createClinicWithAdmin(
  input: ClinicInput,
  admin: { name: string; email: string; temporaryPassword: string },
) {
  const actor = await getActor();
  if (!canManageClinicRegistration(actor)) throw new ForbiddenError();

  // The first administrator must be a new or existing staff account, never a pet owner or platform admin.
  const existing = await prisma.user.findUnique({ where: { email: admin.email }, select: { role: true } });
  if (existing && existing.role !== "CLINIC_STAFF") {
    return { ok: false as const, field: "adminEmail", message: "This email belongs to a non-staff account. Use a work email." };
  }

  const slug = await uniqueSlug(input.name);
  const clinic = await prisma.clinic.create({
    data: { ...toClinicData(input), slug, status: "ACTIVE" },
    select: { id: true },
  });

  const userId = await findOrCreateStaffUser(admin.name, admin.email, admin.temporaryPassword);
  await prisma.clinicStaff.create({ data: { userId, clinicId: clinic.id, role: "CLINIC_ADMIN" } });

  await audit({ actorId: actor.userId, clinicId: clinic.id, action: "CLINIC_CREATED", entityType: "Clinic", entityId: clinic.id });
  await audit({
    actorId: actor.userId,
    clinicId: clinic.id,
    action: "STAFF_ADDED",
    entityType: "ClinicStaff",
    entityId: userId,
    details: { role: "CLINIC_ADMIN" },
  });
  return { ok: true as const, id: clinic.id };
}

export async function setClinicStatus(clinicId: string, status: "PENDING" | "ACTIVE" | "SUSPENDED") {
  const actor = await getActor();
  if (!canManageClinicRegistration(actor)) throw new ForbiddenError();
  await prisma.clinic.update({ where: { id: clinicId }, data: { status } });
  await audit({
    actorId: actor.userId,
    clinicId,
    action: "CLINIC_STATUS_CHANGED",
    entityType: "Clinic",
    entityId: clinicId,
    details: { status },
  });
}

// ---------------------------------------------------------------------------
// Clinic administration (clinic administrators of that clinic only)
// ---------------------------------------------------------------------------

export async function updateClinicProfile(clinicId: string, input: ClinicInput) {
  const actor = await getActor();
  if (!canManageClinicProfile(actor, clinicId) && !canManageClinicRegistration(actor)) throw new ForbiddenError();
  await prisma.clinic.update({ where: { id: clinicId }, data: toClinicData(input) });
  await audit({
    actorId: actor.userId,
    clinicId,
    action: "CLINIC_UPDATED",
    entityType: "Clinic",
    entityId: clinicId,
    details: { fields: Object.keys(input) },
  });
}

export async function replaceOpeningHours(clinicId: string, hours: z.infer<typeof openingHoursSchema>) {
  const actor = await getActor();
  if (!canManageClinicProfile(actor, clinicId)) throw new ForbiddenError();
  await prisma.$transaction([
    prisma.clinicOpeningHours.deleteMany({ where: { clinicId } }),
    prisma.clinicOpeningHours.createMany({ data: hours.map((h) => ({ ...h, clinicId })) }),
  ]);
  await audit({ actorId: actor.userId, clinicId, action: "CLINIC_HOURS_UPDATED", entityType: "Clinic", entityId: clinicId });
}

export async function addClinicService(clinicId: string, input: z.infer<typeof clinicServiceSchema>) {
  const actor = await getActor();
  if (!canManageClinicProfile(actor, clinicId)) throw new ForbiddenError();
  await prisma.clinicService.upsert({
    where: { clinicId_name: { clinicId, name: input.name } },
    create: { clinicId, name: input.name, description: input.description ?? null },
    update: { description: input.description ?? null, isActive: true },
  });
  await audit({ actorId: actor.userId, clinicId, action: "CLINIC_SERVICES_UPDATED", entityType: "Clinic", entityId: clinicId });
}

export async function setClinicServiceActive(clinicId: string, serviceId: string, isActive: boolean) {
  const actor = await getActor();
  if (!canManageClinicProfile(actor, clinicId)) throw new ForbiddenError();
  await prisma.clinicService.updateMany({ where: { id: serviceId, clinicId }, data: { isActive } });
  await audit({ actorId: actor.userId, clinicId, action: "CLINIC_SERVICES_UPDATED", entityType: "Clinic", entityId: clinicId });
}

export async function listClinicStaff(clinicId: string) {
  const actor = await getActor();
  if (!canManageClinicStaff(actor, clinicId)) throw new ForbiddenError();
  return prisma.clinicStaff.findMany({
    where: { clinicId },
    select: {
      id: true,
      role: true,
      status: true,
      createdAt: true,
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: [{ user: { name: "asc" } }, { role: "asc" }],
  });
}

/** Adds a staff role. Creates the user account if the email is new. */
export async function addClinicStaff(clinicId: string, input: z.infer<typeof staffMemberSchema>) {
  const actor = await getActor();
  if (!canManageClinicStaff(actor, clinicId)) throw new ForbiddenError();

  const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true, role: true } });
  if (existing?.role === "PLATFORM_ADMIN") {
    return { ok: false as const, message: "This email belongs to a platform administrator account." };
  }
  if (existing?.role === "PET_OWNER") {
    return {
      ok: false as const,
      message: "This email is registered as a pet owner account. Use a separate work email for staff.",
    };
  }

  const userId = await findOrCreateStaffUser(input.name, input.email, input.temporaryPassword);
  const already = await prisma.clinicStaff.findUnique({
    where: { userId_clinicId_role: { userId, clinicId, role: input.role } },
  });
  if (already) {
    if (already.status === "ACTIVE") return { ok: false as const, message: "This person already has that role here." };
    await prisma.clinicStaff.update({ where: { id: already.id }, data: { status: "ACTIVE" } });
  } else {
    await prisma.clinicStaff.create({ data: { userId, clinicId, role: input.role } });
  }

  await audit({
    actorId: actor.userId,
    clinicId,
    action: "STAFF_ADDED",
    entityType: "ClinicStaff",
    entityId: userId,
    details: { role: input.role },
  });
  return { ok: true as const, createdAccount: !existing };
}

export async function setStaffStatus(clinicId: string, staffId: string, status: "ACTIVE" | "INACTIVE") {
  const actor = await getActor();
  if (!canManageClinicStaff(actor, clinicId)) throw new ForbiddenError();

  const membership = await prisma.clinicStaff.findFirst({ where: { id: staffId, clinicId } });
  if (!membership) return { ok: false as const, message: "Staff member not found." };

  // A clinic must always keep at least one active administrator.
  if (status === "INACTIVE" && membership.role === "CLINIC_ADMIN") {
    const admins = await prisma.clinicStaff.count({ where: { clinicId, role: "CLINIC_ADMIN", status: "ACTIVE" } });
    if (admins <= 1) return { ok: false as const, message: "The clinic must keep at least one active administrator." };
  }

  await prisma.clinicStaff.update({ where: { id: staffId }, data: { status } });
  await audit({
    actorId: actor.userId,
    clinicId,
    action: "STAFF_UPDATED",
    entityType: "ClinicStaff",
    entityId: membership.userId,
    details: { role: membership.role, status },
  });
  return { ok: true as const };
}

/** Active vets at a clinic (used for assigning appointments). */
export async function listClinicVets(clinicId: string) {
  const actor = await getActor();
  if (!isStaffAt(actor, clinicId)) throw new ForbiddenError();
  const rows = await prisma.clinicStaff.findMany({
    where: { clinicId, role: "VET", status: "ACTIVE" },
    select: { user: { select: { id: true, name: true } } },
    orderBy: { user: { name: "asc" } },
  });
  return rows.map((r) => r.user);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toClinicData(input: ClinicInput) {
  return {
    name: input.name,
    description: input.description ?? null,
    addressLine: input.addressLine,
    city: input.city,
    phoneNumber: input.phoneNumber ?? null,
    email: input.email ?? null,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
    appointmentSlotMinutes: input.appointmentSlotMinutes,
  };
}

async function uniqueSlug(name: string): Promise<string> {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "clinic";
  // "map" is used by the /clinics/map page.
  let slug = base === "map" ? "map-clinic" : base;
  for (let i = 2; await prisma.clinic.findUnique({ where: { slug }, select: { id: true } }); i++) {
    slug = `${base}-${i}`;
  }
  return slug;
}

/** Returns the id of a staff user, creating the account (with a hashed password) when needed. */
async function findOrCreateStaffUser(name: string, email: string, password: string): Promise<string> {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) return existing.id;

  // Better Auth creates the user and the hashed credential. The role is then
  // set on the server; users can never choose their own role.
  const created = await auth.api.signUpEmail({ body: { name, email, password } });
  await prisma.user.update({ where: { id: created.user.id }, data: { role: "CLINIC_STAFF" } });
  return created.user.id;
}
