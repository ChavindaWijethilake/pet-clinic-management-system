import "server-only";
import { prisma } from "@/server/db";
import { getActor } from "@/server/auth";
import { audit } from "@/server/audit";
import type { z } from "zod";
import type { petSchema } from "@/lib/validation";

type PetInput = z.infer<typeof petSchema>;

const petSummarySelect = {
  id: true,
  name: true,
  species: true,
  breed: true,
  dateOfBirth: true,
  sex: true,
  isActive: true,
} as const;

/** The signed-in owner's pets. Other owners' pets are never included. */
export async function listMyPets(includeInactive = false) {
  const actor = await getActor();
  return prisma.pet.findMany({
    where: { ownerId: actor.userId, ...(includeInactive ? {} : { isActive: true }) },
    select: petSummarySelect,
    orderBy: { name: "asc" },
  });
}

/**
 * One of the signed-in owner's pets. Returns null when the pet does not
 * exist OR belongs to someone else, so the caller shows "not found" in both
 * cases and does not reveal that the pet exists.
 */
export async function getMyPet(petId: string) {
  const actor = await getActor();
  return prisma.pet.findFirst({
    where: { id: petId, ownerId: actor.userId },
    select: {
      ...petSummarySelect,
      colour: true,
      weightKg: true,
      microchipNumber: true,
      notes: true,
      createdAt: true,
    },
  });
}

export async function createMyPet(input: PetInput) {
  const actor = await getActor();
  const pet = await prisma.pet.create({
    data: { ...toPetData(input), ownerId: actor.userId },
    select: { id: true },
  });
  await audit({ actorId: actor.userId, action: "PET_CREATED", entityType: "Pet", entityId: pet.id });
  return pet;
}

export async function updateMyPet(petId: string, input: PetInput) {
  const actor = await getActor();
  // updateMany with the owner in the where-clause: another owner's pet matches nothing.
  const result = await prisma.pet.updateMany({
    where: { id: petId, ownerId: actor.userId },
    data: toPetData(input),
  });
  if (result.count === 0) return false;
  await audit({
    actorId: actor.userId,
    action: "PET_UPDATED",
    entityType: "Pet",
    entityId: petId,
    details: { fields: Object.keys(input) },
  });
  return true;
}

/** Pets are deactivated rather than deleted, so their health history is kept. */
export async function setMyPetActive(petId: string, isActive: boolean) {
  const actor = await getActor();
  const result = await prisma.pet.updateMany({
    where: { id: petId, ownerId: actor.userId },
    data: { isActive },
  });
  if (result.count > 0) {
    await audit({
      actorId: actor.userId,
      action: "PET_UPDATED",
      entityType: "Pet",
      entityId: petId,
      details: { isActive },
    });
  }
  return result.count > 0;
}

function toPetData(input: PetInput) {
  return {
    name: input.name,
    species: input.species,
    breed: input.breed ?? null,
    dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
    sex: input.sex,
    colour: input.colour ?? null,
    weightKg: input.weightKg ?? null,
    microchipNumber: input.microchipNumber ?? null,
    notes: input.notes ?? null,
  };
}

/** Data for the dog-registration preparation checklist (owner's own dogs only). */
export async function getDogRegistrationData(dogId: string | undefined) {
  const actor = await getActor();
  const [owner, dog] = await Promise.all([
    prisma.user.findUnique({ where: { id: actor.userId }, select: { name: true, email: true, phoneNumber: true } }),
    dogId
      ? prisma.pet.findFirst({
          where: { id: dogId, ownerId: actor.userId, species: "DOG" },
          select: {
            id: true,
            name: true,
            breed: true,
            sex: true,
            dateOfBirth: true,
            colour: true,
            microchipNumber: true,
            vaccinations: {
              where: { vaccineName: { contains: "rabies", mode: "insensitive" } },
              select: { administeredOn: true, nextDueOn: true, clinic: { select: { name: true } } },
            },
          },
        })
      : null,
  ]);
  return { owner, dog };
}
