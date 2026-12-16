import { beforeAll, describe, expect, it, vi } from "vitest";
import { createWorld, signInAs } from "../support/fixtures";

// The code under test reads the signed-in user and Next.js request data; tests supply them.
vi.mock("@/server/auth", async () => ({ getActor: (await import("../support/fixtures")).testActor }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const { prisma } = await import("@/server/db");
const { getVetPetHealth, createConsultation } = await import("@/server/dal/health-records");
const { grantConsent, withdrawConsent } = await import("@/server/dal/consents");
const { consultationSchema } = await import("@/lib/validation");

let world: Awaited<ReturnType<typeof createWorld>>;

beforeAll(async () => {
  world = await createWorld(prisma);
  // Rex has history at clinic A only: one consultation and one vaccination.
  await prisma.consultation.create({
    data: {
      petId: world.pets.rex,
      clinicId: world.clinicA,
      vetId: world.actors.vetA.userId,
      consultationDate: new Date("2026-11-01T04:00:00Z"),
      presentingComplaint: "Clinic A consultation",
    },
  });
  await prisma.vaccination.create({
    data: {
      petId: world.pets.rex,
      clinicId: world.clinicA,
      administeredById: world.actors.vetA.userId,
      vaccineName: "Rabies",
      administeredOn: new Date("2026-11-01"),
    },
  });
});

const lastAudit = (actorId: string) =>
  prisma.auditLog.findFirst({ where: { actorId }, orderBy: { createdAt: "desc" }, select: { action: true, outcome: true } });

async function activeConsentId(clinicId: string) {
  const c = await prisma.recordSharingConsent.findFirstOrThrow({
    where: { petId: world.pets.rex, clinicId, status: "ACTIVE" },
    select: { id: true },
  });
  return c.id;
}

describe.skipIf(!process.env.TEST_DATABASE_URL)("consent-based record sharing", () => {
  it("TC-38 / TC-41 lets the vet who treated the pet see their own clinic's records", async () => {
    signInAs(world.actors.vetA);
    const record = await getVetPetHealth(world.clinicA, world.pets.rex);
    expect(record?.consultations).toHaveLength(1);
    expect(await lastAudit(world.actors.vetA.userId)).toMatchObject({ action: "HEALTH_RECORD_VIEWED" });
  });

  it("TC-51 / SEC-06 denies another clinic's vet without consent, and audits the attempt", async () => {
    signInAs(world.actors.vetB);
    expect(await getVetPetHealth(world.clinicB, world.pets.rex)).toBeNull();
    expect(await lastAudit(world.actors.vetB.userId)).toMatchObject({ action: "ACCESS_DENIED", outcome: "DENIED" });
  });

  it("TC-52 / SEC-03 does not let a vet use a clinic they do not work at", async () => {
    signInAs(world.actors.vetB);
    expect(await getVetPetHealth(world.clinicA, world.pets.rex)).toBeNull();
  });

  it("TC-49 / TC-50 shows full history to the receiving clinic after the owner grants consent", async () => {
    signInAs(world.actors.owner);
    expect(await grantConsent({ petId: world.pets.rex, clinicId: world.clinicB, scope: "FULL_HISTORY" })).toEqual({ ok: true });

    signInAs(world.actors.vetB);
    const record = await getVetPetHealth(world.clinicB, world.pets.rex);
    expect(record?.consultations.map((c) => c.presentingComplaint)).toEqual(["Clinic A consultation"]);
    expect(record?.vaccinations).toHaveLength(1);
    const actions = await prisma.auditLog.findMany({ where: { actorId: world.actors.vetB.userId }, select: { action: true } });
    expect(actions.map((a) => a.action)).toContain("SHARED_RECORD_VIEWED");
  });

  it("SEC-04 never shows clinical records to assistants, even with consent", async () => {
    signInAs(world.actors.assistantB);
    expect(await getVetPetHealth(world.clinicB, world.pets.rex)).toBeNull();
  });

  it("TC-54 refuses a second consent while one is current, and lets only the owner grant", async () => {
    signInAs(world.actors.owner);
    expect((await grantConsent({ petId: world.pets.rex, clinicId: world.clinicB, scope: "FULL_HISTORY" })).ok).toBe(false);
    signInAs(world.actors.otherOwner);
    expect((await grantConsent({ petId: world.pets.rex, clinicId: world.clinicB, scope: "FULL_HISTORY" })).ok).toBe(false);
  });

  it("TC-53 / TC-55 stops access immediately on withdrawal but keeps the consent row", async () => {
    const consentId = await activeConsentId(world.clinicB);
    signInAs(world.actors.otherOwner);
    expect((await withdrawConsent(consentId)).ok).toBe(false); // not their pet

    signInAs(world.actors.owner);
    expect((await withdrawConsent(consentId)).ok).toBe(true);

    signInAs(world.actors.vetB);
    expect(await getVetPetHealth(world.clinicB, world.pets.rex)).toBeNull();
    expect(await prisma.recordSharingConsent.findUnique({ where: { id: consentId }, select: { status: true } })).toEqual({
      status: "WITHDRAWN",
    });
  });

  it("limits a vaccinations-only consent to vaccination records", async () => {
    signInAs(world.actors.owner);
    expect((await grantConsent({ petId: world.pets.rex, clinicId: world.clinicB, scope: "VACCINATIONS_ONLY" })).ok).toBe(true);

    signInAs(world.actors.vetB);
    const record = await getVetPetHealth(world.clinicB, world.pets.rex);
    expect(record?.consultations).toEqual([]);
    expect(record?.vaccinations).toHaveLength(1);
  });

  it("TC-37 / TC-39 / TC-11 lets only vets write consultations, and only at their own clinic", async () => {
    const input = consultationSchema.parse({ petId: world.pets.rex, consultationDate: "2026-12-01", presentingComplaint: "Should not be saved" });
    const count = () => prisma.consultation.count({ where: { petId: world.pets.rex, presentingComplaint: "Should not be saved" } });

    signInAs(world.actors.assistantB);
    expect(await createConsultation(world.clinicB, input)).toMatchObject({ ok: false });
    signInAs(world.actors.vetB);
    expect(await createConsultation(world.clinicA, input)).toMatchObject({ ok: false });
    expect(await count()).toBe(0);
  });
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("database safeguards", () => {
  it("does not allow audit log entries to be changed or deleted", async () => {
    const row = await prisma.auditLog.findFirstOrThrow({ select: { id: true } });
    await expect(prisma.auditLog.update({ where: { id: row.id }, data: { action: "TAMPERED" } })).rejects.toThrow();
    await expect(prisma.auditLog.delete({ where: { id: row.id } })).rejects.toThrow();
  });

  it("does not allow consent rows to be deleted", async () => {
    const row = await prisma.recordSharingConsent.findFirstOrThrow({ select: { id: true } });
    await expect(prisma.recordSharingConsent.delete({ where: { id: row.id } })).rejects.toThrow();
  });
});
