import "server-only";
import { prisma } from "@/server/db";
import { getActor } from "@/server/auth";
import { audit } from "@/server/audit";
import { notify } from "@/server/notify";
import {
  ACTIVE_APPOINTMENT_STATUSES,
  canManageClinicAppointment,
  canTransition,
  canViewClinicAppointments,
  hasClinicRole,
  type AppointmentStatus,
} from "@/server/permissions";
import { generateSlots, isValidSlotStart, localToInstant } from "@/lib/scheduling";
import { formatDateTime } from "@/lib/format";

/** Owners may cancel or reschedule up to this many hours before the start time. */
export const OWNER_CHANGE_CUTOFF_HOURS = 2;
/** How far ahead appointments can be booked. */
export const BOOKING_WINDOW_DAYS = 60;

export type BookingResult =
  | { ok: true; appointmentId: string }
  | { ok: false; field?: string; message: string };

// ---------------------------------------------------------------------------
// Availability
// ---------------------------------------------------------------------------

/** Free slots at an ACTIVE clinic for one local date ("YYYY-MM-DD"). */
export async function getAvailableSlots(clinicId: string, date: string, excludeAppointmentId?: string) {
  const clinic = await prisma.clinic.findFirst({
    where: { id: clinicId, status: "ACTIVE" },
    select: { appointmentSlotMinutes: true, openingHours: true },
  });
  if (!clinic) return [];

  const dayStart = localToInstant(date, 0);
  const dayEnd = localToInstant(date, 24 * 60);
  const taken = await prisma.appointment.findMany({
    where: {
      clinicId,
      status: { in: ACTIVE_APPOINTMENT_STATUSES },
      startsAt: { lt: dayEnd },
      endsAt: { gt: dayStart },
      ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}),
    },
    select: { startsAt: true, endsAt: true },
  });

  return generateSlots({
    date,
    openingHours: clinic.openingHours,
    slotMinutes: clinic.appointmentSlotMinutes,
    taken,
  });
}

// ---------------------------------------------------------------------------
// Pet owner operations
// ---------------------------------------------------------------------------

export async function bookAppointment(input: {
  petId: string;
  clinicId: string;
  startsAt: string;
  reason: string;
}): Promise<BookingResult> {
  const actor = await getActor();

  const pet = await prisma.pet.findFirst({
    where: { id: input.petId, ownerId: actor.userId, isActive: true },
    select: { id: true, name: true },
  });
  if (!pet) return { ok: false, field: "petId", message: "Choose one of your pets." };

  const clinic = await prisma.clinic.findFirst({
    where: { id: input.clinicId, status: "ACTIVE" },
    select: { id: true, name: true, appointmentSlotMinutes: true, openingHours: true },
  });
  if (!clinic) return { ok: false, field: "clinicId", message: "This clinic is not accepting bookings." };

  const startsAt = new Date(input.startsAt);
  const check = checkSlot(startsAt, clinic);
  if (!check.ok) return check;
  const endsAt = new Date(startsAt.getTime() + clinic.appointmentSlotMinutes * 60_000);

  const created = await reserveSlot(clinic.id, startsAt, endsAt, null, (tx) =>
    tx.appointment.create({
      data: {
        petId: pet.id,
        ownerId: actor.userId,
        clinicId: clinic.id,
        startsAt,
        endsAt,
        reason: input.reason,
        statusHistory: { create: { toStatus: "PENDING", changedById: actor.userId } },
      },
      select: { id: true },
    }),
  );
  if (!created) return slotTaken();

  await audit({
    actorId: actor.userId,
    clinicId: clinic.id,
    action: "APPOINTMENT_CREATED",
    entityType: "Appointment",
    entityId: created.id,
  });
  await notify({
    userId: actor.userId,
    type: "APPOINTMENT_BOOKED",
    subject: "Appointment request received",
    message: `Your appointment request for ${pet.name} at ${clinic.name} on ${formatDateTime(startsAt)} has been sent. The clinic will confirm it.`,
    relatedEntityId: created.id,
  });
  return { ok: true, appointmentId: created.id };
}

export async function listMyAppointments() {
  const actor = await getActor();
  return prisma.appointment.findMany({
    where: { ownerId: actor.userId },
    select: appointmentListSelect,
    orderBy: { startsAt: "desc" },
  });
}

export async function getMyAppointment(appointmentId: string) {
  const actor = await getActor();
  return prisma.appointment.findFirst({
    where: { id: appointmentId, ownerId: actor.userId },
    select: {
      ...appointmentListSelect,
      cancellationReason: true,
      statusHistory: {
        select: { fromStatus: true, toStatus: true, reason: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function cancelMyAppointment(appointmentId: string, reason?: string) {
  const actor = await getActor();
  const appt = await prisma.appointment.findFirst({
    where: { id: appointmentId, ownerId: actor.userId },
    select: { id: true, status: true, startsAt: true, clinicId: true },
  });
  if (!appt) return { ok: false as const, message: "Appointment not found." };
  if (!canTransition(appt.status, "CANCELLED")) {
    return { ok: false as const, message: "This appointment can no longer be cancelled." };
  }
  if (!ownerMayChange(appt.startsAt)) {
    return {
      ok: false as const,
      message: `Appointments can only be cancelled online up to ${OWNER_CHANGE_CUTOFF_HOURS} hours before. Please call the clinic.`,
    };
  }

  await applyStatusChange(appt.id, appt.status, "CANCELLED", actor.userId, reason ?? "Cancelled by owner");
  await audit({
    actorId: actor.userId,
    clinicId: appt.clinicId,
    action: "APPOINTMENT_STATUS_CHANGED",
    entityType: "Appointment",
    entityId: appt.id,
    details: { from: appt.status, to: "CANCELLED", by: "owner" },
  });
  return { ok: true as const };
}

export async function rescheduleMyAppointment(appointmentId: string, newStart: string): Promise<BookingResult> {
  const actor = await getActor();
  const appt = await prisma.appointment.findFirst({
    where: { id: appointmentId, ownerId: actor.userId },
    select: {
      id: true,
      status: true,
      startsAt: true,
      clinic: { select: { id: true, name: true, status: true, appointmentSlotMinutes: true, openingHours: true } },
    },
  });
  if (!appt) return { ok: false, message: "Appointment not found." };
  if (!ACTIVE_APPOINTMENT_STATUSES.includes(appt.status)) {
    return { ok: false, message: "Only pending or confirmed appointments can be rescheduled." };
  }
  if (!ownerMayChange(appt.startsAt)) {
    return {
      ok: false,
      message: `Appointments can only be rescheduled online up to ${OWNER_CHANGE_CUTOFF_HOURS} hours before.`,
    };
  }
  if (appt.clinic.status !== "ACTIVE") return { ok: false, message: "This clinic is not accepting bookings." };

  const startsAt = new Date(newStart);
  const check = checkSlot(startsAt, appt.clinic);
  if (!check.ok) return check;
  const endsAt = new Date(startsAt.getTime() + appt.clinic.appointmentSlotMinutes * 60_000);

  // A rescheduled appointment goes back to PENDING so the clinic confirms the new time.
  const updated = await reserveSlot(appt.clinic.id, startsAt, endsAt, appt.id, (tx) =>
    tx.appointment.update({
      where: { id: appt.id },
      data: {
        startsAt,
        endsAt,
        status: "PENDING",
        statusHistory: {
          create: {
            fromStatus: appt.status,
            toStatus: "PENDING",
            changedById: actor.userId,
            reason: `Rescheduled from ${formatDateTime(appt.startsAt)}`,
          },
        },
      },
      select: { id: true },
    }),
  );
  if (!updated) return slotTaken();

  await audit({
    actorId: actor.userId,
    clinicId: appt.clinic.id,
    action: "APPOINTMENT_RESCHEDULED",
    entityType: "Appointment",
    entityId: appt.id,
  });
  await notify({
    userId: actor.userId,
    type: "APPOINTMENT_RESCHEDULED",
    subject: "Appointment rescheduled",
    message: `Your appointment at ${appt.clinic.name} has been moved to ${formatDateTime(startsAt)}. The clinic will confirm the new time.`,
    relatedEntityId: appt.id,
  });
  return { ok: true, appointmentId: appt.id };
}

// ---------------------------------------------------------------------------
// Clinic operations
// ---------------------------------------------------------------------------

export async function listClinicAppointments(
  clinicId: string,
  filter: { from?: Date; to?: Date; status?: AppointmentStatus; vetOnly?: boolean } = {},
) {
  const actor = await getActor();
  if (!canViewClinicAppointments(actor, clinicId)) return null;

  return prisma.appointment.findMany({
    where: {
      clinicId,
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.from || filter.to
        ? { startsAt: { ...(filter.from ? { gte: filter.from } : {}), ...(filter.to ? { lt: filter.to } : {}) } }
        : {}),
      ...(filter.vetOnly ? { vetId: actor.userId } : {}),
    },
    select: {
      ...appointmentListSelect,
      owner: { select: { name: true, phoneNumber: true } },
      consultation: { select: { id: true } },
    },
    orderBy: { startsAt: "asc" },
  });
}

export async function getClinicAppointment(clinicId: string, appointmentId: string) {
  const actor = await getActor();
  if (!canViewClinicAppointments(actor, clinicId)) return null;
  return prisma.appointment.findFirst({
    where: { id: appointmentId, clinicId },
    select: {
      ...appointmentListSelect,
      cancellationReason: true,
      owner: { select: { name: true, email: true, phoneNumber: true } },
      consultation: { select: { id: true } },
      statusHistory: {
        select: { fromStatus: true, toStatus: true, reason: true, createdAt: true, changedBy: { select: { name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function changeAppointmentStatus(
  clinicId: string,
  appointmentId: string,
  to: Exclude<AppointmentStatus, "PENDING">,
  reason?: string,
) {
  const actor = await getActor();
  if (!canManageClinicAppointment(actor, clinicId)) return { ok: false as const, message: "Not permitted." };

  const appt = await prisma.appointment.findFirst({
    where: { id: appointmentId, clinicId },
    select: { id: true, status: true, ownerId: true, startsAt: true, pet: { select: { name: true } }, clinic: { select: { name: true } } },
  });
  if (!appt) return { ok: false as const, message: "Appointment not found." };
  if (!canTransition(appt.status, to)) {
    return { ok: false as const, message: `A ${appt.status.toLowerCase()} appointment cannot be marked ${to.toLowerCase()}.` };
  }
  if ((to === "COMPLETED" || to === "NO_SHOW") && appt.startsAt > new Date()) {
    return { ok: false as const, message: "An appointment cannot be completed or marked as a no-show before it starts." };
  }

  await applyStatusChange(appt.id, appt.status, to, actor.userId, reason);
  await audit({
    actorId: actor.userId,
    clinicId,
    action: "APPOINTMENT_STATUS_CHANGED",
    entityType: "Appointment",
    entityId: appt.id,
    details: { from: appt.status, to },
  });

  if (to === "CONFIRMED" || to === "CANCELLED") {
    await notify({
      userId: appt.ownerId,
      type: to === "CONFIRMED" ? "APPOINTMENT_CONFIRMED" : "APPOINTMENT_CANCELLED",
      subject: to === "CONFIRMED" ? "Appointment confirmed" : "Appointment cancelled by the clinic",
      message:
        to === "CONFIRMED"
          ? `${appt.clinic.name} has confirmed ${appt.pet.name}'s appointment on ${formatDateTime(appt.startsAt)}.`
          : `${appt.clinic.name} has cancelled ${appt.pet.name}'s appointment on ${formatDateTime(appt.startsAt)}.${reason ? ` Reason: ${reason}` : ""}`,
      relatedEntityId: appt.id,
    });
  }
  return { ok: true as const };
}

export async function assignVet(clinicId: string, appointmentId: string, vetId: string | null) {
  const actor = await getActor();
  if (!canManageClinicAppointment(actor, clinicId)) return { ok: false as const, message: "Not permitted." };

  if (vetId) {
    const isVet = await prisma.clinicStaff.findFirst({ where: { clinicId, userId: vetId, role: "VET", status: "ACTIVE" } });
    if (!isVet) return { ok: false as const, message: "Choose a veterinarian from this clinic." };
  }
  const result = await prisma.appointment.updateMany({
    where: { id: appointmentId, clinicId, status: { in: ACTIVE_APPOINTMENT_STATUSES } },
    data: { vetId },
  });
  if (result.count === 0) return { ok: false as const, message: "Appointment not found or already closed." };
  await audit({
    actorId: actor.userId,
    clinicId,
    action: "APPOINTMENT_STATUS_CHANGED",
    entityType: "Appointment",
    entityId: appointmentId,
    details: { vetAssigned: vetId },
  });
  return { ok: true as const };
}

/** Today's appointments for the clinic dashboard. Vets see their own first. */
export async function clinicDayCounts(clinicId: string, from: Date, to: Date) {
  const actor = await getActor();
  if (!canViewClinicAppointments(actor, clinicId)) return null;
  const grouped = await prisma.appointment.groupBy({
    by: ["status"],
    where: { clinicId, startsAt: { gte: from, lt: to } },
    _count: true,
  });
  return Object.fromEntries(grouped.map((g) => [g.status, g._count])) as Partial<Record<AppointmentStatus, number>>;
}

export function isVetAt(actor: Awaited<ReturnType<typeof getActor>>, clinicId: string) {
  return hasClinicRole(actor, clinicId, "VET");
}

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------

const appointmentListSelect = {
  id: true,
  startsAt: true,
  endsAt: true,
  reason: true,
  status: true,
  createdAt: true,
  pet: { select: { id: true, name: true, species: true, breed: true } },
  clinic: { select: { id: true, name: true, slug: true, city: true, phoneNumber: true } },
  vet: { select: { id: true, name: true } },
} as const;

/** Whether the owner may still cancel or reschedule online. */
export function ownerMayChange(startsAt: Date): boolean {
  return startsAt.getTime() - Date.now() >= OWNER_CHANGE_CUTOFF_HOURS * 3_600_000;
}

function checkSlot(
  startsAt: Date,
  clinic: { appointmentSlotMinutes: number; openingHours: { dayOfWeek: number; opensAt: string; closesAt: string }[] },
): BookingResult | { ok: true } {
  if (Number.isNaN(startsAt.getTime())) return { ok: false, field: "startsAt", message: "Choose a time slot." };
  if (startsAt <= new Date()) return { ok: false, field: "startsAt", message: "Choose a time in the future." };
  if (startsAt.getTime() > Date.now() + BOOKING_WINDOW_DAYS * 86_400_000) {
    return { ok: false, field: "startsAt", message: `Bookings open ${BOOKING_WINDOW_DAYS} days in advance.` };
  }
  if (!isValidSlotStart({ startsAt, openingHours: clinic.openingHours, slotMinutes: clinic.appointmentSlotMinutes })) {
    return { ok: false, field: "startsAt", message: "That time is outside the clinic's appointment slots." };
  }
  return { ok: true };
}

function slotTaken(): BookingResult {
  return { ok: false, field: "startsAt", message: "Sorry, that slot has just been taken. Please choose another time." };
}

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/**
 * Double-booking protection. Inside one transaction:
 *  1. lock the clinic row, so concurrent bookings for the same clinic queue up;
 *  2. re-check that no active appointment overlaps the requested time;
 *  3. write the appointment.
 * A partial unique index on (clinicId, startsAt) for active appointments is a
 * second safety net at the database level (see the migration).
 * Returns null when the slot is no longer free.
 */
async function reserveSlot<T>(
  clinicId: string,
  startsAt: Date,
  endsAt: Date,
  excludeAppointmentId: string | null,
  write: (tx: Tx) => Promise<T>,
): Promise<T | null> {
  try {
    return await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM clinics WHERE id = ${clinicId} FOR UPDATE`;
      const clash = await tx.appointment.findFirst({
        where: {
          clinicId,
          status: { in: ACTIVE_APPOINTMENT_STATUSES },
          startsAt: { lt: endsAt },
          endsAt: { gt: startsAt },
          ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}),
        },
        select: { id: true },
      });
      if (clash) return null;
      return write(tx);
    });
  } catch (error) {
    if (isUniqueViolation(error)) return null;
    throw error;
  }
}

async function applyStatusChange(
  appointmentId: string,
  from: AppointmentStatus,
  to: AppointmentStatus,
  changedById: string,
  reason?: string,
) {
  await prisma.$transaction([
    prisma.appointment.update({
      where: { id: appointmentId, status: from }, // fails if the status changed meanwhile
      data: { status: to, ...(to === "CANCELLED" ? { cancellationReason: reason ?? null } : {}) },
    }),
    prisma.appointmentStatusHistory.create({
      data: { appointmentId, fromStatus: from, toStatus: to, changedById, reason: reason ?? null },
    }),
  ]);
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "P2002";
}
