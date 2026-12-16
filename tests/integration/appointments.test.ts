import { beforeAll, describe, expect, it, vi } from "vitest";
import { createWorld, signInAs } from "../support/fixtures";

// The code under test reads the signed-in user and Next.js request data; tests supply them.
vi.mock("@/server/auth", async () => ({ getActor: (await import("../support/fixtures")).testActor }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const { prisma } = await import("@/server/db");
const { bookAppointment, cancelMyAppointment, changeAppointmentStatus, getMyAppointment } = await import(
  "@/server/dal/appointments"
);
const { localToInstant, tomorrowInSriLanka } = await import("@/lib/scheduling");

let world: Awaited<ReturnType<typeof createWorld>>;
const at = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return localToInstant(tomorrowInSriLanka(), h * 60 + m).toISOString();
};

beforeAll(async () => {
  world = await createWorld(prisma);
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("appointment booking", () => {
  it("TC-29 books a free slot as PENDING with a status history entry", async () => {
    signInAs(world.actors.owner);
    const result = await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt: at("09:00"), reason: "Check-up" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const appt = await prisma.appointment.findUniqueOrThrow({ where: { id: result.appointmentId }, include: { statusHistory: true } });
    expect(appt.status).toBe("PENDING");
    expect(appt.statusHistory.map((h) => h.toStatus)).toEqual(["PENDING"]);
  });

  it("TC-31 lets only one of two simultaneous requests take the same slot", async () => {
    signInAs(world.actors.owner);
    const startsAt = at("10:00");
    const results = await Promise.all([
      bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt, reason: "First" }),
      bookAppointment({ petId: world.pets.bella, clinicId: world.clinicA, startsAt, reason: "Second" }),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.find((r) => !r.ok)).toMatchObject({ field: "startsAt" });
    const active = await prisma.appointment.count({
      where: { clinicId: world.clinicA, startsAt: new Date(startsAt), status: { in: ["PENDING", "CONFIRMED"] } },
    });
    expect(active).toBe(1);
  });

  it("TC-31 is protected by the database even if application checks are bypassed", async () => {
    const startsAt = new Date(at("11:00"));
    const row = {
      petId: world.pets.rex,
      ownerId: world.actors.owner.userId,
      clinicId: world.clinicA,
      startsAt,
      endsAt: new Date(startsAt.getTime() + 30 * 60_000),
      reason: "Direct insert",
    };
    await prisma.appointment.create({ data: row });
    await expect(prisma.appointment.create({ data: row })).rejects.toMatchObject({ code: "P2002" });
  });

  it("frees the slot again once an appointment is cancelled", async () => {
    signInAs(world.actors.owner);
    const startsAt = at("12:00");
    const first = await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt, reason: "Will cancel" });
    if (!first.ok) throw new Error(first.message);
    expect((await cancelMyAppointment(first.appointmentId)).ok).toBe(true);
    const again = await bookAppointment({ petId: world.pets.bella, clinicId: world.clinicA, startsAt, reason: "Rebook" });
    expect(again.ok).toBe(true);
  });

  it("TC-30 / TC-31 rejects times that are not real slots, and pets the user does not own", async () => {
    signInAs(world.actors.owner);
    expect(await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt: at("09:10"), reason: "x" })).toMatchObject({ ok: false, field: "startsAt" });
    expect(await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt: at("20:00"), reason: "x" })).toMatchObject({ ok: false, field: "startsAt" });

    signInAs(world.actors.otherOwner);
    expect(await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt: at("13:00"), reason: "x" })).toMatchObject({ ok: false, field: "petId" });
  });

  it("TC-32 / SEC-10 hides one owner's appointment from another owner", async () => {
    signInAs(world.actors.owner);
    const booked = await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt: at("14:00"), reason: "Private" });
    if (!booked.ok) throw new Error(booked.message);

    signInAs(world.actors.otherOwner);
    expect(await getMyAppointment(booked.appointmentId)).toBeNull();
    expect((await cancelMyAppointment(booked.appointmentId)).ok).toBe(false);
  });

  it("TC-35 / TC-36 lets only staff of the clinic confirm an appointment", async () => {
    signInAs(world.actors.owner);
    const booked = await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt: at("15:00"), reason: "Confirm me" });
    if (!booked.ok) throw new Error(booked.message);

    signInAs(world.actors.vetB); // works at clinic B, not A
    expect((await changeAppointmentStatus(world.clinicA, booked.appointmentId, "CONFIRMED")).ok).toBe(false);

    signInAs(world.actors.vetA);
    expect((await changeAppointmentStatus(world.clinicA, booked.appointmentId, "CONFIRMED")).ok).toBe(true);
    // Cannot be marked completed before it has started.
    expect((await changeAppointmentStatus(world.clinicA, booked.appointmentId, "COMPLETED")).ok).toBe(false);
  });
});
