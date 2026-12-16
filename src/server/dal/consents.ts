import "server-only";
import type { z } from "zod";
import { prisma } from "@/server/db";
import { getActor } from "@/server/auth";
import { audit } from "@/server/audit";
import { notify } from "@/server/notify";
import { isConsentCurrent } from "@/server/permissions";
import type { grantConsentSchema } from "@/lib/validation";

export type ConsentDisplayStatus = "ACTIVE" | "WITHDRAWN" | "EXPIRED";

function displayStatus(c: { status: "ACTIVE" | "WITHDRAWN"; expiresAt: Date | null }): ConsentDisplayStatus {
  if (c.status === "WITHDRAWN") return "WITHDRAWN";
  return isConsentCurrent(c) ? "ACTIVE" : "EXPIRED";
}

/** All consents (current and past) for one of the owner's pets. */
export async function listConsentsForMyPet(petId: string) {
  const actor = await getActor();
  const pet = await prisma.pet.findFirst({ where: { id: petId, ownerId: actor.userId }, select: { id: true } });
  if (!pet) return null;
  const rows = await prisma.recordSharingConsent.findMany({
    where: { petId },
    select: {
      id: true,
      scope: true,
      status: true,
      grantedAt: true,
      expiresAt: true,
      withdrawnAt: true,
      clinic: { select: { id: true, name: true, city: true } },
    },
    orderBy: { grantedAt: "desc" },
  });
  return rows.map((r) => ({ ...r, displayStatus: displayStatus(r) }));
}

/** All consents granted by the signed-in owner, across their pets. */
export async function listMyConsents() {
  const actor = await getActor();
  const rows = await prisma.recordSharingConsent.findMany({
    where: { ownerId: actor.userId },
    select: {
      id: true,
      scope: true,
      status: true,
      grantedAt: true,
      expiresAt: true,
      withdrawnAt: true,
      pet: { select: { id: true, name: true } },
      clinic: { select: { id: true, name: true, city: true } },
    },
    orderBy: { grantedAt: "desc" },
  });
  return rows.map((r) => ({ ...r, displayStatus: displayStatus(r) }));
}

export async function grantConsent(input: z.infer<typeof grantConsentSchema>) {
  const actor = await getActor();
  const pet = await prisma.pet.findFirst({
    where: { id: input.petId, ownerId: actor.userId, isActive: true },
    select: { id: true, name: true },
  });
  if (!pet) return { ok: false as const, message: "Pet not found." };

  const clinic = await prisma.clinic.findFirst({
    where: { id: input.clinicId, status: "ACTIVE" },
    select: { id: true, name: true },
  });
  if (!clinic) return { ok: false as const, message: "Choose an active clinic." };

  const existing = await prisma.recordSharingConsent.findMany({
    where: { petId: pet.id, clinicId: clinic.id, status: "ACTIVE" },
    select: { status: true, expiresAt: true },
  });
  if (existing.some((c) => isConsentCurrent(c))) {
    return {
      ok: false as const,
      message: `${clinic.name} can already see ${pet.name}'s records. Withdraw that consent first to change it.`,
    };
  }

  const consent = await prisma.recordSharingConsent.create({
    data: {
      petId: pet.id,
      ownerId: actor.userId,
      clinicId: clinic.id,
      scope: input.scope,
      // Expiry is the end of the chosen day in Sri Lanka time.
      expiresAt: input.expiresOn ? new Date(`${input.expiresOn}T23:59:59+05:30`) : null,
    },
    select: { id: true },
  });

  await audit({
    actorId: actor.userId,
    clinicId: clinic.id,
    action: "CONSENT_GRANTED",
    entityType: "RecordSharingConsent",
    entityId: consent.id,
    details: { petId: pet.id, scope: input.scope },
  });
  await notify({
    userId: actor.userId,
    type: "CONSENT_GRANTED",
    subject: "Record sharing turned on",
    message: `${clinic.name} can now view ${pet.name}'s health records from other clinics. You can withdraw this at any time.`,
    relatedEntityId: consent.id,
  });
  return { ok: true as const };
}

/** Withdrawal keeps the row (for the history) and stops access immediately. */
export async function withdrawConsent(consentId: string) {
  const actor = await getActor();
  const consent = await prisma.recordSharingConsent.findFirst({
    where: { id: consentId, ownerId: actor.userId },
    select: { id: true, status: true, clinicId: true, petId: true, pet: { select: { name: true } }, clinic: { select: { name: true } } },
  });
  if (!consent) return { ok: false as const, message: "Consent not found." };
  if (consent.status === "WITHDRAWN") return { ok: false as const, message: "This consent has already been withdrawn." };

  await prisma.recordSharingConsent.update({
    where: { id: consent.id },
    data: { status: "WITHDRAWN", withdrawnAt: new Date() },
  });
  await audit({
    actorId: actor.userId,
    clinicId: consent.clinicId,
    action: "CONSENT_WITHDRAWN",
    entityType: "RecordSharingConsent",
    entityId: consent.id,
    details: { petId: consent.petId },
  });
  await notify({
    userId: actor.userId,
    type: "CONSENT_WITHDRAWN",
    subject: "Record sharing withdrawn",
    message: `${consent.clinic.name} can no longer view ${consent.pet.name}'s records from other clinics.`,
    relatedEntityId: consent.id,
  });
  return { ok: true as const };
}
