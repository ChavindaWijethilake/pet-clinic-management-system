import "server-only";
import type { z } from "zod";
import { prisma } from "@/server/db";
import { getActor } from "@/server/auth";
import { audit } from "@/server/audit";
import {
  canWriteClinicalRecord,
  isConsentCurrent,
  vetRecordVisibility,
  type RecordVisibility,
} from "@/server/permissions";
import type { consultationSchema, vaccinationSchema } from "@/lib/validation";

const consultationSelect = {
  id: true,
  consultationDate: true,
  presentingComplaint: true,
  observations: true,
  assessment: true,
  treatment: true,
  medicationNotes: true,
  followUpNotes: true,
  weightKg: true,
  temperatureC: true,
  clinicId: true,
  appointmentId: true,
  clinic: { select: { name: true } },
  vet: { select: { name: true } },
} as const;

const vaccinationSelect = {
  id: true,
  vaccineName: true,
  administeredOn: true,
  batchNumber: true,
  dosage: true,
  nextDueOn: true,
  notes: true,
  clinicId: true,
  clinic: { select: { name: true } },
  administeredBy: { select: { name: true } },
} as const;

// ---------------------------------------------------------------------------
// Pet owner view: the full history of the owner's own pet, from every clinic
// ---------------------------------------------------------------------------

export async function getOwnerPetHealth(petId: string) {
  const actor = await getActor();
  const pet = await prisma.pet.findFirst({ where: { id: petId, ownerId: actor.userId }, select: { id: true } });
  if (!pet) return null;

  const [consultations, vaccinations] = await Promise.all([
    prisma.consultation.findMany({ where: { petId }, select: consultationSelect, orderBy: { consultationDate: "desc" } }),
    prisma.vaccination.findMany({ where: { petId }, select: vaccinationSelect, orderBy: { administeredOn: "desc" } }),
  ]);
  return { consultations, vaccinations };
}

// ---------------------------------------------------------------------------
// Vet view at a specific clinic
// ---------------------------------------------------------------------------

/** Works out what a vet at `clinicId` may see of a pet. */
async function visibilityFor(clinicId: string, petId: string): Promise<RecordVisibility> {
  const actor = await getActor();
  const [appointment, ownRecord, consents] = await Promise.all([
    prisma.appointment.findFirst({
      where: { petId, clinicId, status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] } },
      select: { id: true },
    }),
    prisma.consultation.findFirst({ where: { petId, clinicId }, select: { id: true } }),
    prisma.recordSharingConsent.findMany({
      where: { petId, clinicId, status: "ACTIVE" },
      select: { scope: true, status: true, expiresAt: true },
    }),
  ]);
  const current = consents.filter((c) => isConsentCurrent(c));
  // If several consents are current, the widest scope applies.
  const consent =
    current.find((c) => c.scope === "FULL_HISTORY") ?? current.find((c) => c.scope === "VACCINATIONS_ONLY") ?? null;

  return vetRecordVisibility(actor, clinicId, {
    linkedToClinic: Boolean(appointment || ownRecord),
    consent,
  });
}

/**
 * A pet's health record as seen by a vet at `clinicId`. Returns null (shown as
 * "not found") if the vet may not see this pet. Every view is audited, and views
 * of other clinics' records are audited separately.
 */
export async function getVetPetHealth(clinicId: string, petId: string) {
  const actor = await getActor();
  const visibility = await visibilityFor(clinicId, petId);
  if (!visibility.allowed) {
    await audit({
      actorId: actor.userId,
      clinicId,
      action: "ACCESS_DENIED",
      entityType: "Pet",
      entityId: petId,
      outcome: "DENIED",
      details: { area: "health-record" },
    });
    return null;
  }

  const pet = await prisma.pet.findUnique({
    where: { id: petId },
    select: {
      id: true,
      name: true,
      species: true,
      breed: true,
      sex: true,
      dateOfBirth: true,
      colour: true,
      weightKg: true,
      microchipNumber: true,
      owner: { select: { name: true, phoneNumber: true } },
    },
  });
  if (!pet) return null;

  const otherClinicFilter = { petId, clinicId: { not: clinicId } };
  const [ownConsultations, ownVaccinations, otherConsultations, otherVaccinations] = await Promise.all([
    prisma.consultation.findMany({ where: { petId, clinicId }, select: consultationSelect, orderBy: { consultationDate: "desc" } }),
    prisma.vaccination.findMany({ where: { petId, clinicId }, select: vaccinationSelect, orderBy: { administeredOn: "desc" } }),
    visibility.otherClinics === "FULL"
      ? prisma.consultation.findMany({ where: otherClinicFilter, select: consultationSelect, orderBy: { consultationDate: "desc" } })
      : Promise.resolve([]),
    visibility.otherClinics !== "NONE"
      ? prisma.vaccination.findMany({ where: otherClinicFilter, select: vaccinationSelect, orderBy: { administeredOn: "desc" } })
      : Promise.resolve([]),
  ]);

  await audit({
    actorId: actor.userId,
    clinicId,
    action: "HEALTH_RECORD_VIEWED",
    entityType: "Pet",
    entityId: petId,
  });
  if (otherConsultations.length > 0 || otherVaccinations.length > 0) {
    await audit({
      actorId: actor.userId,
      clinicId,
      action: "SHARED_RECORD_VIEWED",
      entityType: "Pet",
      entityId: petId,
      details: { scope: visibility.otherClinics },
    });
  }

  return {
    pet,
    visibility,
    consultations: [...ownConsultations, ...otherConsultations].sort(
      (a, b) => b.consultationDate.getTime() - a.consultationDate.getTime(),
    ),
    vaccinations: [...ownVaccinations, ...otherVaccinations].sort(
      (a, b) => b.administeredOn.getTime() - a.administeredOn.getTime(),
    ),
  };
}

/** Pets a vet may open at this clinic: pets with appointments here, or shared with this clinic. */
export async function listClinicPatients(clinicId: string, search?: string) {
  const actor = await getActor();
  if (!canWriteClinicalRecord(actor, clinicId)) return null;
  const q = search?.trim();
  return prisma.pet.findMany({
    where: {
      OR: [
        { appointments: { some: { clinicId, status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] } } } },
        {
          consents: {
            some: { clinicId, status: "ACTIVE", OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
          },
        },
      ],
      ...(q
        ? {
            AND: [
              {
                OR: [
                  { name: { contains: q, mode: "insensitive" } },
                  { owner: { name: { contains: q, mode: "insensitive" } } },
                  { microchipNumber: { contains: q, mode: "insensitive" } },
                ],
              },
            ],
          }
        : {}),
    },
    select: { id: true, name: true, species: true, breed: true, owner: { select: { name: true } } },
    orderBy: { name: "asc" },
    take: 100,
  });
}

// ---------------------------------------------------------------------------
// Writing records (vets of the clinic only)
// ---------------------------------------------------------------------------

type WriteResult = { ok: true; id: string } | { ok: false; message: string };

export async function createConsultation(
  clinicId: string,
  input: z.infer<typeof consultationSchema>,
): Promise<WriteResult> {
  const actor = await getActor();
  if (!canWriteClinicalRecord(actor, clinicId)) return { ok: false, message: "Only veterinarians can add consultations." };
  const visibility = await visibilityFor(clinicId, input.petId);
  if (!visibility.allowed) return { ok: false, message: "Pet not found." };

  if (input.appointmentId) {
    const appt = await prisma.appointment.findFirst({
      where: { id: input.appointmentId, clinicId, petId: input.petId },
      select: { status: true, consultation: { select: { id: true } } },
    });
    if (!appt) return { ok: false, message: "Appointment not found for this pet." };
    if (appt.consultation) return { ok: false, message: "This appointment already has a consultation record." };
    if (appt.status === "CANCELLED" || appt.status === "NO_SHOW") {
      return { ok: false, message: "Consultations cannot be added to cancelled or missed appointments." };
    }
  }

  const consultation = await prisma.consultation.create({
    data: {
      petId: input.petId,
      clinicId,
      vetId: actor.userId,
      appointmentId: input.appointmentId ?? null,
      consultationDate: new Date(),
      presentingComplaint: input.presentingComplaint,
      observations: input.observations ?? null,
      assessment: input.assessment ?? null,
      treatment: input.treatment ?? null,
      medicationNotes: input.medicationNotes ?? null,
      followUpNotes: input.followUpNotes ?? null,
      weightKg: input.weightKg ?? null,
      temperatureC: input.temperatureC ?? null,
    },
    select: { id: true },
  });

  if (input.weightKg) {
    await prisma.pet.update({ where: { id: input.petId }, data: { weightKg: input.weightKg } });
  }
  await audit({
    actorId: actor.userId,
    clinicId,
    action: "CONSULTATION_CREATED",
    entityType: "Consultation",
    entityId: consultation.id,
    details: { petId: input.petId },
  });
  return { ok: true, id: consultation.id };
}

/** Vets may correct consultations written at their own clinic. */
export async function updateConsultation(
  clinicId: string,
  consultationId: string,
  input: z.infer<typeof consultationSchema>,
): Promise<WriteResult> {
  const actor = await getActor();
  if (!canWriteClinicalRecord(actor, clinicId)) return { ok: false, message: "Only veterinarians can edit consultations." };
  const result = await prisma.consultation.updateMany({
    where: { id: consultationId, clinicId, petId: input.petId },
    data: {
      presentingComplaint: input.presentingComplaint,
      observations: input.observations ?? null,
      assessment: input.assessment ?? null,
      treatment: input.treatment ?? null,
      medicationNotes: input.medicationNotes ?? null,
      followUpNotes: input.followUpNotes ?? null,
      weightKg: input.weightKg ?? null,
      temperatureC: input.temperatureC ?? null,
    },
  });
  if (result.count === 0) return { ok: false, message: "Consultation not found." };
  await audit({
    actorId: actor.userId,
    clinicId,
    action: "CONSULTATION_UPDATED",
    entityType: "Consultation",
    entityId: consultationId,
    details: { petId: input.petId },
  });
  return { ok: true, id: consultationId };
}

export async function getConsultationForEdit(clinicId: string, consultationId: string) {
  const actor = await getActor();
  if (!canWriteClinicalRecord(actor, clinicId)) return null;
  return prisma.consultation.findFirst({ where: { id: consultationId, clinicId }, select: { ...consultationSelect, petId: true } });
}

export async function createVaccination(
  clinicId: string,
  input: z.infer<typeof vaccinationSchema>,
): Promise<WriteResult> {
  const actor = await getActor();
  if (!canWriteClinicalRecord(actor, clinicId)) return { ok: false, message: "Only veterinarians can record vaccinations." };
  const visibility = await visibilityFor(clinicId, input.petId);
  if (!visibility.allowed) return { ok: false, message: "Pet not found." };

  const vaccination = await prisma.vaccination.create({
    data: {
      petId: input.petId,
      clinicId,
      administeredById: actor.userId,
      vaccineName: input.vaccineName,
      administeredOn: new Date(input.administeredOn),
      batchNumber: input.batchNumber ?? null,
      dosage: input.dosage ?? null,
      nextDueOn: input.nextDueOn ? new Date(input.nextDueOn) : null,
      notes: input.notes ?? null,
    },
    select: { id: true },
  });
  await audit({
    actorId: actor.userId,
    clinicId,
    action: "VACCINATION_CREATED",
    entityType: "Vaccination",
    entityId: vaccination.id,
    details: { petId: input.petId },
  });
  return { ok: true, id: vaccination.id };
}

// ---------------------------------------------------------------------------
// Reminders
// ---------------------------------------------------------------------------

export interface DueVaccination {
  id: string;
  vaccineName: string;
  nextDueOn: Date;
  overdue: boolean;
  pet: { id: string; name: string };
  clinic: { name: string };
}

/**
 * Only the most recent dose of each vaccine counts: once the next dose has
 * been given, the older dose's due date no longer applies.
 */
export function currentDueDoses<
  T extends { vaccineName: string; administeredOn: Date; nextDueOn: Date | null; pet: { id: string } },
>(rows: T[]): T[] {
  const latest = new Map<string, T>();
  for (const row of rows) {
    const key = `${row.pet.id}:${row.vaccineName.trim().toLowerCase()}`;
    const seen = latest.get(key);
    if (!seen || row.administeredOn > seen.administeredOn) latest.set(key, row);
  }
  return [...latest.values()].filter((r) => r.nextDueOn !== null);
}

/** Vaccinations due within `days` days (or overdue) for the signed-in owner's pets. */
export async function upcomingVaccinationsForOwner(days = 30): Promise<DueVaccination[]> {
  const actor = await getActor();
  const rows = await prisma.vaccination.findMany({
    where: { pet: { ownerId: actor.userId, isActive: true } },
    select: {
      id: true,
      vaccineName: true,
      administeredOn: true,
      nextDueOn: true,
      pet: { select: { id: true, name: true } },
      clinic: { select: { name: true } },
    },
  });
  const today = new Date(new Date().toISOString().slice(0, 10));
  const until = new Date(today.getTime() + days * 86_400_000);
  return currentDueDoses(rows)
    .filter((r) => r.nextDueOn! <= until)
    .map((r) => ({
      id: r.id,
      vaccineName: r.vaccineName,
      nextDueOn: r.nextDueOn!,
      overdue: r.nextDueOn! < today,
      pet: r.pet,
      clinic: r.clinic,
    }))
    .sort((a, b) => a.nextDueOn.getTime() - b.nextDueOn.getTime());
}
