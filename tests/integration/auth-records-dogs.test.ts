import { beforeAll, describe, expect, it, vi } from "vitest";
import { createWorld, signInAs } from "../support/fixtures";

// Better Auth runs for real against the test database; only the signed-in user
// for data-access functions and the Next.js request objects are supplied by the test.
vi.mock("@/server/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/auth")>()),
  getActor: (await import("../support/fixtures")).testActor,
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined, getAll: () => [], set: () => {}, delete: () => {}, has: () => false }),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const { prisma } = await import("@/server/db");
const { auth } = await import("@/server/auth");
const { loginAction } = await import("@/app/(auth)/actions");
const { updateConsultation, getVetPetHealth } = await import("@/server/dal/health-records");
const { getDogRegistrationData } = await import("@/server/dal/pets");
const { buildDogChecklist, checklistProgress } = await import("@/lib/dog-registration");
const { consultationSchema } = await import("@/lib/validation");

let world: Awaited<ReturnType<typeof createWorld>>;
const PASSWORD = "Correct-Horse-42";
let activeEmail: string;
let suspendedEmail: string;

beforeAll(async () => {
  world = await createWorld(prisma);
  activeEmail = `active-${world.tag}@example.com`;
  suspendedEmail = `suspended-${world.tag}@example.com`;
  for (const email of [activeEmail, suspendedEmail]) {
    await auth.api.signUpEmail({ body: { name: "Login Test", email, password: PASSWORD } });
  }
  await prisma.user.update({ where: { email: suspendedEmail }, data: { accountStatus: "SUSPENDED" } });
  await prisma.session.deleteMany({ where: { user: { email: { in: [activeEmail, suspendedEmail] } } } });
});

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
};
const login = (email: string, password: string) => loginAction({}, form({ email, password }));
const sessionsOf = (email: string) => prisma.session.count({ where: { user: { email } } });

describe.skipIf(!process.env.TEST_DATABASE_URL)("TC-04 / TC-05 login", () => {
  it("TC-04 signs in an active account with the right password", async () => {
    // A successful login ends in a Next.js redirect, which is thrown.
    await expect(login(activeEmail, PASSWORD)).rejects.toMatchObject({ digest: expect.stringContaining("NEXT_REDIRECT") });
    expect(await sessionsOf(activeEmail)).toBe(1);
  });

  it("TC-05 gives the same message for a wrong password and an unknown email", async () => {
    const wrong = await login(activeEmail, "Wrong-Password-1");
    const unknown = await login(`nobody-${world.tag}@example.com`, PASSWORD);
    expect(wrong.message).toBe("Incorrect email address or password.");
    expect(unknown.message).toBe(wrong.message);
  });

  it("does not reveal a suspended account to someone without its password", async () => {
    const result = await login(suspendedEmail, "Wrong-Password-1");
    expect(result.message).toBe("Incorrect email address or password.");
  });

  it("refuses a suspended account with the right password and creates no session", async () => {
    const result = await login(suspendedEmail, PASSWORD);
    expect(result.message).toBe("This account is not active. Please contact the platform administrator.");
    expect(await sessionsOf(suspendedEmail)).toBe(0);
    const logged = await prisma.auditLog.findFirst({
      where: { action: "AUTH_LOGIN_FAILED", outcome: "DENIED", actor: { email: suspendedEmail } },
    });
    expect(logged).not.toBeNull();
  });
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("TC-40 editing consultations", () => {
  let consultationId: string;
  const input = (complaint: string) => consultationSchema.parse({ petId: world.pets.rex, presentingComplaint: complaint });

  beforeAll(async () => {
    // Rex is first seen at clinic A, which gives clinic A's vets access to him.
    const created = await prisma.consultation.create({
      data: {
        petId: world.pets.rex,
        clinicId: world.clinicA,
        vetId: world.actors.vetA.userId,
        consultationDate: new Date(),
        presentingComplaint: "Coughing at night",
      },
    });
    consultationId = created.id;
  });

  it("lets a vet of the clinic correct the consultation", async () => {
    signInAs(world.actors.vetA);
    expect(await updateConsultation(world.clinicA, consultationId, input("Coughing at night, worse after exercise"))).toMatchObject({ ok: true });
    const health = await getVetPetHealth(world.clinicA, world.pets.rex);
    expect(health?.consultations[0].presentingComplaint).toBe("Coughing at night, worse after exercise");
  });

  it("rejects edits from other clinics, assistants, administrators and owners", async () => {
    for (const [actor, clinicId] of [
      [world.actors.vetB, world.clinicA],
      [world.actors.vetB, world.clinicB],
      [world.actors.assistantB, world.clinicB],
      [world.actors.clinicAdminA, world.clinicA],
      [world.actors.owner, world.clinicA],
    ] as const) {
      signInAs(actor);
      expect((await updateConsultation(clinicId, consultationId, input("Tampered"))).ok).toBe(false);
    }
    const saved = await prisma.consultation.findUniqueOrThrow({ where: { id: consultationId } });
    expect(saved.presentingComplaint).toBe("Coughing at night, worse after exercise");
  });

  it("cannot move a consultation to a different pet", async () => {
    signInAs(world.actors.vetA);
    const result = await updateConsultation(
      world.clinicA,
      consultationId,
      consultationSchema.parse({ petId: world.pets.bella, presentingComplaint: "Moved" }),
    );
    expect(result).toEqual({ ok: false, message: "Consultation not found." });
  });
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("TC-70..73 dog-registration preparation", () => {
  beforeAll(async () => {
    await prisma.pet.update({
      where: { id: world.pets.rex },
      data: { breed: "Mixed", sex: "MALE", dateOfBirth: new Date("2022-04-01"), colour: "Brown with white chest" },
    });
    await prisma.vaccination.create({
      data: {
        petId: world.pets.rex,
        clinicId: world.clinicA,
        administeredById: world.actors.vetA.userId,
        vaccineName: "Anti-Rabies",
        administeredOn: new Date("2026-06-01"),
        nextDueOn: new Date("2027-06-01"),
      },
    });
    await prisma.user.update({ where: { id: world.actors.owner.userId }, data: { phoneNumber: "+94 70 000 0099" } });
  });

  it("TC-71 / TC-73 shows the dog's details as entered, with the latest rabies dose", async () => {
    signInAs(world.actors.owner);
    const { owner, dog } = await getDogRegistrationData(world.pets.rex);
    const items = buildDogChecklist({
      owner: owner!,
      dog: dog!,
      rabies: dog!.vaccinations.map((v) => ({ ...v, clinicName: v.clinic.name })),
      today: new Date("2026-12-16"),
    });
    const value = (key: string) => items.find((i) => i.key === key)?.value;
    expect(value("dogName")).toBe("Rex");
    expect(value("breed")).toBe("Mixed");
    expect(value("colour")).toBe("Brown with white chest");
    expect(value("dob")).toBe("2022-04-01");
    expect(value("ownerPhone")).toBe("+94 70 000 0099");
    expect(value("rabies")).toMatch(/^Given 2026-06-01 at clinic-a .*; next due 2027-06-01$/);
    expect(checklistProgress(items).ready).toBe(true);
  });

  it("TC-72 marks the dog as not ready while required details are missing", async () => {
    signInAs(world.actors.owner);
    const { owner, dog } = await getDogRegistrationData(world.pets.bella);
    const items = buildDogChecklist({ owner: owner!, dog: dog!, rabies: [] });
    expect(items.filter((i) => i.status === "MISSING").map((i) => i.key)).toEqual(
      expect.arrayContaining(["breed", "sex", "dob", "colour", "rabies"]),
    );
    expect(checklistProgress(items).ready).toBe(false);
  });

  it("only prepares information for the owner's own dogs", async () => {
    signInAs(world.actors.otherOwner);
    expect((await getDogRegistrationData(world.pets.rex)).dog).toBeNull();
    signInAs(world.actors.owner);
    const cat = await prisma.pet.create({ data: { ownerId: world.actors.owner.userId, name: "Whiskers", species: "CAT" } });
    expect((await getDogRegistrationData(cat.id)).dog).toBeNull();
  });
});
