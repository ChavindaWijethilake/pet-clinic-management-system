import { randomUUID } from "node:crypto";
import type { Actor } from "@/server/permissions";

/**
 * The signed-in user for the code under test. Tests set this before calling
 * a data-access function; the mocked getActor() returns it.
 */
export const session: { actor: Actor | null } = { actor: null };

export function signInAs(actor: Actor) {
  session.actor = actor;
}

/** Stand-in for getActor(): returns the user set with signInAs(). */
export async function testActor(): Promise<Actor> {
  if (!session.actor) throw new Error("No signed-in user in this test");
  return session.actor;
}

type Db = typeof import("@/server/db").prisma;

/** Creates an isolated set of records for one test file. Ids are random, so runs never collide. */
export async function createWorld(prisma: Db) {
  const tag = randomUUID().slice(0, 8);
  const user = (name: string, role: "PET_OWNER" | "CLINIC_STAFF" | "PLATFORM_ADMIN") =>
    prisma.user.create({ data: { name, email: `${name}-${tag}@example.com`, role }, select: { id: true } });

  const [owner, otherOwner, vetA, vetB, assistantB, clinicAdminA, platformAdmin] = await Promise.all([
    user("owner", "PET_OWNER"),
    user("other-owner", "PET_OWNER"),
    user("vet-a", "CLINIC_STAFF"),
    user("vet-b", "CLINIC_STAFF"),
    user("assistant-b", "CLINIC_STAFF"),
    user("clinic-admin-a", "CLINIC_STAFF"),
    user("platform-admin", "PLATFORM_ADMIN"),
  ]);

  // Open every day so tests do not depend on which weekday they run.
  const openingHours = { create: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({ dayOfWeek, opensAt: "08:00", closesAt: "18:00" })) };
  const clinic = (name: string, lat: number) =>
    prisma.clinic.create({
      data: {
        name: `${name} ${tag}`,
        slug: `${name}-${tag}`,
        addressLine: "Test address",
        city: "Kandy",
        latitude: lat,
        longitude: 80.63,
        status: "ACTIVE",
        appointmentSlotMinutes: 30,
        openingHours,
      },
      select: { id: true },
    });
  const [clinicA, clinicB] = await Promise.all([clinic("clinic-a", 7.29), clinic("clinic-b", 7.33)]);

  await prisma.clinicStaff.createMany({
    data: [
      { userId: vetA.id, clinicId: clinicA.id, role: "VET" },
      { userId: vetB.id, clinicId: clinicB.id, role: "VET" },
      { userId: assistantB.id, clinicId: clinicB.id, role: "ASSISTANT" },
      { userId: clinicAdminA.id, clinicId: clinicA.id, role: "CLINIC_ADMIN" },
    ],
  });

  const pet = (name: string) =>
    prisma.pet.create({ data: { ownerId: owner.id, name, species: "DOG" }, select: { id: true } });
  const [rex, bella] = await Promise.all([pet("Rex"), pet("Bella")]);

  const actors = {
    owner: { userId: owner.id, platformRole: "PET_OWNER", memberships: [] },
    otherOwner: { userId: otherOwner.id, platformRole: "PET_OWNER", memberships: [] },
    vetA: { userId: vetA.id, platformRole: "CLINIC_STAFF", memberships: [{ clinicId: clinicA.id, roles: ["VET"] }] },
    vetB: { userId: vetB.id, platformRole: "CLINIC_STAFF", memberships: [{ clinicId: clinicB.id, roles: ["VET"] }] },
    assistantB: {
      userId: assistantB.id,
      platformRole: "CLINIC_STAFF",
      memberships: [{ clinicId: clinicB.id, roles: ["ASSISTANT"] }],
    },
    clinicAdminA: {
      userId: clinicAdminA.id,
      platformRole: "CLINIC_STAFF",
      memberships: [{ clinicId: clinicA.id, roles: ["CLINIC_ADMIN"] }],
    },
    platformAdmin: { userId: platformAdmin.id, platformRole: "PLATFORM_ADMIN", memberships: [] },
  } satisfies Record<string, Actor>;

  return { tag, clinicA: clinicA.id, clinicB: clinicB.id, pets: { rex: rex.id, bella: bella.id }, actors };
}
