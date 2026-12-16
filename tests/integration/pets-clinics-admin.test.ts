import { beforeAll, describe, expect, it, vi } from "vitest";
import { createWorld, signInAs } from "../support/fixtures";

// The code under test reads the signed-in user and Next.js request data; tests supply them.
vi.mock("@/server/auth", async () => ({
  getActor: (await import("../support/fixtures")).testActor,
  // Staff accounts are created through Better Auth; a plain insert is enough here.
  auth: {
    api: {
      signUpEmail: async ({ body }: { body: { name: string; email: string } }) => {
        const { prisma } = await import("@/server/db");
        const user = await prisma.user.create({ data: { name: body.name, email: body.email }, select: { id: true } });
        return { user };
      },
    },
  },
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const { prisma } = await import("@/server/db");
const { listMyPets, getMyPet, createMyPet, updateMyPet, setMyPetActive } = await import("@/server/dal/pets");
const {
  createClinicWithAdmin,
  updateClinicProfile,
  getClinicForStaff,
  getPublicClinicBySlug,
  searchPublicClinics,
  addClinicStaff,
  setStaffStatus,
  listClinicStaff,
  ForbiddenError,
} = await import("@/server/dal/clinics");
const { listPlatformAudit, listClinicAudit, setUserStatus, platformStats } = await import("@/server/dal/admin");
const { petSchema, clinicSchema, staffMemberSchema } = await import("@/lib/validation");

let world: Awaited<ReturnType<typeof createWorld>>;

beforeAll(async () => {
  world = await createWorld(prisma);
});

/** Next.js notFound() throws an error whose digest marks it as a 404. */
const isNotFound = (error: unknown) => String((error as { digest?: string })?.digest ?? "").includes("404");

const clinicInput = (name: string) =>
  clinicSchema.parse({ name, addressLine: "12 Peradeniya Road", city: "Kandy", latitude: "7.29", longitude: "80.63" });

describe.skipIf(!process.env.TEST_DATABASE_URL)("pet management", () => {
  it("TC-18 creates a pet profile from valid information", async () => {
    signInAs(world.actors.owner);
    const pet = await createMyPet(petSchema.parse({ name: "Milo", species: "CAT", sex: "MALE", weightKg: "4.2" }));
    const saved = await getMyPet(pet.id);
    expect(saved).toMatchObject({ name: "Milo", species: "CAT", sex: "MALE", weightKg: 4.2 });
  });

  it("TC-19 saves changes to an existing pet profile", async () => {
    signInAs(world.actors.owner);
    const updated = await updateMyPet(world.pets.bella, petSchema.parse({ name: "Bella", species: "DOG", breed: "Labrador" }));
    expect(updated).toBe(true);
    expect((await getMyPet(world.pets.bella))?.breed).toBe("Labrador");
  });

  it("TC-20 / TC-23 shows the owner all of their own pets", async () => {
    signInAs(world.actors.owner);
    const names = (await listMyPets()).map((p) => p.name);
    expect(names).toEqual(expect.arrayContaining(["Rex", "Bella", "Milo"]));
  });

  it("TC-21 / SEC-02 hides another owner's pet and refuses to change it", async () => {
    signInAs(world.actors.otherOwner);
    expect(await getMyPet(world.pets.rex)).toBeNull();
    expect(await listMyPets()).toHaveLength(0);
    expect(await updateMyPet(world.pets.rex, petSchema.parse({ name: "Stolen", species: "DOG" }))).toBe(false);
    expect(await setMyPetActive(world.pets.rex, false)).toBe(false);
    signInAs(world.actors.owner);
    expect((await getMyPet(world.pets.rex))?.name).toBe("Rex");
  });

  it("TC-22 rejects incomplete required pet information", () => {
    const result = petSchema.safeParse({ name: "", species: "" });
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((i) => i.path[0]);
    expect(fields).toEqual(expect.arrayContaining(["name", "species"]));
  });

  it("archives a pet instead of deleting it", async () => {
    signInAs(world.actors.owner);
    expect(await setMyPetActive(world.pets.bella, false)).toBe(true);
    expect((await listMyPets()).map((p) => p.name)).not.toContain("Bella");
    expect((await listMyPets(true)).map((p) => p.name)).toContain("Bella");
    await setMyPetActive(world.pets.bella, true);
  });
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("clinic management", () => {
  let newClinicId: string;

  it("TC-13 lets the platform administrator create a clinic with its first administrator", async () => {
    signInAs(world.actors.platformAdmin);
    const result = await createClinicWithAdmin(clinicInput(`New Clinic ${world.tag}`), {
      name: "First Admin",
      email: `first-admin-${world.tag}@example.com`,
      temporaryPassword: "Temporary-Pass-123",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    newClinicId = result.id;
    const staff = await prisma.clinicStaff.findMany({ where: { clinicId: newClinicId }, select: { role: true } });
    expect(staff).toEqual([{ role: "CLINIC_ADMIN" }]);
  });

  it("refuses a pet owner's email as a clinic administrator", async () => {
    signInAs(world.actors.platformAdmin);
    const ownerEmail = (await prisma.user.findUniqueOrThrow({ where: { id: world.actors.owner.userId } })).email;
    const result = await createClinicWithAdmin(clinicInput(`Other ${world.tag}`), {
      name: "Owner",
      email: ownerEmail,
      temporaryPassword: "Temporary-Pass-123",
    });
    expect(result).toMatchObject({ ok: false, field: "adminEmail" });
  });

  it("TC-14 saves the clinic administrator's changes to their clinic", async () => {
    signInAs(world.actors.clinicAdminA);
    await updateClinicProfile(world.clinicA, { ...clinicInput(`Clinic A Renamed ${world.tag}`), phoneNumber: "0812345678" });
    const clinic = await getClinicForStaff(world.clinicA);
    expect(clinic).toMatchObject({ name: `Clinic A Renamed ${world.tag}`, phoneNumber: "0812345678" });
  });

  it("TC-10 / TC-16 rejects changes from a clinic administrator of another clinic, vets and owners", async () => {
    for (const actor of [world.actors.clinicAdminA, world.actors.vetB, world.actors.owner]) {
      signInAs(actor);
      await expect(updateClinicProfile(world.clinicB, clinicInput("Hijacked"))).rejects.toBeInstanceOf(ForbiddenError);
    }
    signInAs(world.actors.owner);
    await expect(createClinicWithAdmin(clinicInput("Rogue"), { name: "x", email: "x@example.com", temporaryPassword: "Temporary-Pass-123" }))
      .rejects.toBeInstanceOf(ForbiddenError);
  });

  it("TC-17 shows a clinic dashboard only to that clinic's staff", async () => {
    signInAs(world.actors.clinicAdminA);
    expect(await getClinicForStaff(world.clinicA)).not.toBeNull();
    expect(await getClinicForStaff(world.clinicB)).toBeNull();
  });

  it("TC-15 / TC-26 / TC-28 shows public clinic details, including clinics with no optional details", async () => {
    const clinic = await prisma.clinic.findUniqueOrThrow({ where: { id: world.clinicB }, select: { slug: true } });
    const profile = await getPublicClinicBySlug(clinic.slug);
    expect(profile).toMatchObject({ id: world.clinicB, description: null, phoneNumber: null, email: null });
    expect(profile?.openingHours).toHaveLength(7);
  });

  it("TC-24 / TC-25 lists active clinics and finds them by name", async () => {
    const results = await searchPublicClinics({ q: `clinic-b ${world.tag}` });
    expect(results.map((c) => c.id)).toEqual([world.clinicB]);
    expect(await searchPublicClinics({ q: `no clinic is called this ${world.tag}` })).toHaveLength(0);
  });

  it("hides suspended clinics from the public directory", async () => {
    await prisma.clinic.update({ where: { id: newClinicId }, data: { status: "SUSPENDED" } });
    expect((await searchPublicClinics({ q: world.tag })).map((c) => c.id)).not.toContain(newClinicId);
  });
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("roles and staff", () => {
  it("TC-08 lets a clinic administrator give a new staff member a permitted role", async () => {
    signInAs(world.actors.clinicAdminA);
    const result = await addClinicStaff(
      world.clinicA,
      staffMemberSchema.parse({ name: "New Vet", email: `new-vet-${world.tag}@example.com`, role: "VET", temporaryPassword: "Temporary-Pass-123" }),
    );
    expect(result).toEqual({ ok: true, createdAccount: true });
    const user = await prisma.user.findUniqueOrThrow({ where: { email: `new-vet-${world.tag}@example.com` }, select: { role: true } });
    expect(user.role).toBe("CLINIC_STAFF");
  });

  it("refuses to turn a pet owner account into staff", async () => {
    signInAs(world.actors.clinicAdminA);
    const ownerEmail = (await prisma.user.findUniqueOrThrow({ where: { id: world.actors.otherOwner.userId } })).email;
    const result = await addClinicStaff(
      world.clinicA,
      staffMemberSchema.parse({ name: "Owner", email: ownerEmail, role: "VET", temporaryPassword: "Temporary-Pass-123" }),
    );
    expect(result.ok).toBe(false);
  });

  it("TC-09 / SEC-05 does not let vets, assistants or other clinics' admins manage staff", async () => {
    const input = staffMemberSchema.parse({
      name: "Self Promoted",
      email: `self-${world.tag}@example.com`,
      role: "CLINIC_ADMIN",
      temporaryPassword: "Temporary-Pass-123",
    });
    for (const [actor, clinicId] of [
      [world.actors.vetB, world.clinicB],
      [world.actors.assistantB, world.clinicB],
      [world.actors.clinicAdminA, world.clinicB],
    ] as const) {
      signInAs(actor);
      await expect(addClinicStaff(clinicId, input)).rejects.toBeInstanceOf(ForbiddenError);
      await expect(listClinicStaff(clinicId)).rejects.toBeInstanceOf(ForbiddenError);
    }
  });

  it("keeps at least one active administrator in every clinic", async () => {
    signInAs(world.actors.clinicAdminA);
    const own = await prisma.clinicStaff.findFirstOrThrow({
      where: { clinicId: world.clinicA, userId: world.actors.clinicAdminA.userId },
      select: { id: true },
    });
    expect(await setStaffStatus(world.clinicA, own.id, "INACTIVE")).toMatchObject({ ok: false });
  });

  it("TC-12 / SEC-07 hides platform administration and audit logs from other roles", async () => {
    for (const actor of [world.actors.owner, world.actors.vetA, world.actors.clinicAdminA]) {
      signInAs(actor);
      await expect(platformStats()).rejects.toSatisfy(isNotFound);
      await expect(listPlatformAudit({})).rejects.toSatisfy(isNotFound);
      await expect(setUserStatus(world.actors.otherOwner.userId, "SUSPENDED")).rejects.toBeInstanceOf(ForbiddenError);
    }
    // A clinic's activity log is for its own administrator only.
    for (const actor of [world.actors.vetA, world.actors.owner, world.actors.clinicAdminA]) {
      signInAs(actor);
      await expect(listClinicAudit(world.clinicB)).rejects.toSatisfy(isNotFound);
    }
    signInAs(world.actors.clinicAdminA);
    await expect(listClinicAudit(world.clinicA)).resolves.toBeInstanceOf(Array);
  });

  it("lets the platform administrator suspend an account but not their own", async () => {
    signInAs(world.actors.platformAdmin);
    expect(await setUserStatus(world.actors.platformAdmin.userId, "SUSPENDED")).toMatchObject({ ok: false });
    expect(await setUserStatus(world.actors.otherOwner.userId, "SUSPENDED")).toEqual({ ok: true });
    const user = await prisma.user.findUniqueOrThrow({ where: { id: world.actors.otherOwner.userId }, select: { accountStatus: true } });
    expect(user.accountStatus).toBe("SUSPENDED");
    await setUserStatus(world.actors.otherOwner.userId, "ACTIVE");
  });
});
