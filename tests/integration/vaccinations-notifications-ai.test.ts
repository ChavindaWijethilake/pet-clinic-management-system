import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createWorld, signInAs } from "../support/fixtures";
import type { AiProvider, GenerateRequest, GenerateResult } from "@/server/ai/provider";

// The code under test reads the signed-in user and Next.js request data; tests supply them.
vi.mock("@/server/auth", async () => ({ getActor: (await import("../support/fixtures")).testActor }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

// The external AI service is replaced by a stub that records what it was sent.
const ai = vi.hoisted(() => ({
  configured: true,
  requests: [] as GenerateRequest[],
  next: { ok: true, text: "Draft summary" } as GenerateResult,
}));
vi.mock("@/server/ai/provider", () => ({
  getAiProvider: (): AiProvider | null =>
    ai.configured
      ? {
          generate: async (request) => {
            ai.requests.push(request);
            return ai.next;
          },
        }
      : null,
}));

const { prisma } = await import("@/server/db");
const { createVaccination, getOwnerPetHealth } = await import("@/server/dal/health-records");
const { sendVaccinationReminders } = await import("@/server/reminders");
const { notify } = await import("@/server/notify");
const { bookAppointment, cancelMyAppointment, rescheduleMyAppointment, changeAppointmentStatus, listMyAppointments } =
  await import("@/server/dal/appointments");
const { summarisePetHistory, askPetCareAssistant } = await import("@/server/ai/service");
const { PET_CARE_ASSISTANT_PROMPT, HEALTH_SUMMARY_PROMPT } = await import("@/server/ai/prompts");
const { vaccinationSchema } = await import("@/lib/validation");
const { localToInstant, tomorrowInSriLanka } = await import("@/lib/scheduling");

let world: Awaited<ReturnType<typeof createWorld>>;
const DAY = 86_400_000;
const isoDay = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString().slice(0, 10);
const tomorrowAt = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return localToInstant(tomorrowInSriLanka(), h * 60 + m).toISOString();
};

beforeAll(async () => {
  world = await createWorld(prisma);
  // Rex has been seen at clinic A, so clinic A's vet may treat and summarise him.
  await prisma.consultation.create({
    data: {
      petId: world.pets.rex,
      clinicId: world.clinicA,
      vetId: world.actors.vetA.userId,
      consultationDate: new Date(Date.now() - 30 * DAY),
      presentingComplaint: "Limping on the left foreleg",
      treatment: "Rest for one week",
    },
  });
});

afterEach(() => {
  ai.configured = true;
  ai.requests.length = 0;
  ai.next = { ok: true, text: "Draft summary" };
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("vaccinations and reminders", () => {
  it("TC-43 / TC-46 lets the treating vet record a vaccination with a next due date", async () => {
    signInAs(world.actors.vetA);
    const result = await createVaccination(
      world.clinicA,
      vaccinationSchema.parse({ petId: world.pets.rex, vaccineName: "Rabies", administeredOn: isoDay(-360), nextDueOn: isoDay(3) }),
    );
    expect(result.ok).toBe(true);
  });

  it("TC-44 shows the owner their pet's vaccination history", async () => {
    signInAs(world.actors.owner);
    const health = await getOwnerPetHealth(world.pets.rex);
    expect(health?.vaccinations.map((v) => v.vaccineName)).toEqual(["Rabies"]);
  });

  it("TC-45 rejects invalid vaccination information", () => {
    const missing = vaccinationSchema.safeParse({ petId: world.pets.rex, vaccineName: "", administeredOn: "" });
    expect(missing.success).toBe(false);
    const future = vaccinationSchema.safeParse({ petId: world.pets.rex, vaccineName: "DHPP", administeredOn: isoDay(5) });
    expect(future.error?.issues[0].path).toEqual(["administeredOn"]);
    const dueBeforeGiven = vaccinationSchema.safeParse({
      petId: world.pets.rex,
      vaccineName: "DHPP",
      administeredOn: isoDay(-1),
      nextDueOn: isoDay(-10),
    });
    expect(dueBeforeGiven.error?.issues[0].path).toEqual(["nextDueOn"]);
  });

  it("TC-48 refuses vaccination records from assistants, clinic administrators, owners and other clinics", async () => {
    const input = vaccinationSchema.parse({ petId: world.pets.rex, vaccineName: "DHPP", administeredOn: isoDay(-1) });
    for (const [actor, clinicId] of [
      [world.actors.assistantB, world.clinicB],
      [world.actors.clinicAdminA, world.clinicA],
      [world.actors.owner, world.clinicA],
      [world.actors.vetA, world.clinicB],
    ] as const) {
      signInAs(actor);
      expect((await createVaccination(clinicId, input)).ok).toBe(false);
    }
    // A vet with no link to the pet and no consent cannot add to its record either.
    signInAs(world.actors.vetB);
    expect(await createVaccination(world.clinicB, input)).toEqual({ ok: false, message: "Pet not found." });
    expect(await prisma.vaccination.count({ where: { petId: world.pets.rex } })).toBe(1);
  });

  it("TC-47 sends one reminder for a vaccination that is due, and never repeats it", async () => {
    const reminders = () =>
      prisma.notification.count({ where: { userId: world.actors.owner.userId, type: "VACCINATION_REMINDER" } });
    await sendVaccinationReminders();
    expect(await reminders()).toBe(1);
    await sendVaccinationReminders();
    expect(await reminders()).toBe(1);
  });

  it("TC-58 keeps clinical details out of reminder and booking notifications", async () => {
    signInAs(world.actors.owner);
    await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt: tomorrowAt("15:00"), reason: "Skin rash on belly" });
    const messages = await prisma.notification.findMany({ where: { userId: world.actors.owner.userId }, select: { subject: true, message: true } });
    expect(messages.length).toBeGreaterThanOrEqual(2);
    for (const m of messages) {
      expect(`${m.subject} ${m.message}`).not.toMatch(/limping|rest for one week|skin rash/i);
    }
  });
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("notifications", () => {
  it("TC-56 stores the notification and records it as sent", async () => {
    await notify({ userId: world.actors.otherOwner.userId, type: "APPOINTMENT_BOOKED", subject: "Test", message: "Hello" });
    const n = await prisma.notification.findFirstOrThrow({ where: { userId: world.actors.otherOwner.userId, subject: "Test" } });
    expect(n.deliveryStatus).toBe("SENT");
  });

  it("TC-57 records an email failure without breaking the action that sent it", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubGlobal("fetch", async () => {
      throw new Error("connect ECONNREFUSED");
    });
    await expect(
      notify({ userId: world.actors.otherOwner.userId, type: "APPOINTMENT_BOOKED", subject: "Offline", message: "Hello" }),
    ).resolves.toBeUndefined();
    const n = await prisma.notification.findFirstOrThrow({ where: { userId: world.actors.otherOwner.userId, subject: "Offline" } });
    expect(n).toMatchObject({ deliveryStatus: "FAILED", failureReason: "connect ECONNREFUSED" });
  });
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("owner changes to appointments", () => {
  it("TC-33 reschedules an appointment, frees the old slot and asks the clinic to confirm again", async () => {
    signInAs(world.actors.owner);
    const booked = await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt: tomorrowAt("09:00"), reason: "Check-up" });
    if (!booked.ok) throw new Error(booked.message);
    signInAs(world.actors.vetA);
    expect(await changeAppointmentStatus(world.clinicA, booked.appointmentId, "CONFIRMED")).toEqual({ ok: true });

    signInAs(world.actors.owner);
    expect((await rescheduleMyAppointment(booked.appointmentId, tomorrowAt("10:00"))).ok).toBe(true);
    const appt = await prisma.appointment.findUniqueOrThrow({ where: { id: booked.appointmentId } });
    expect(appt).toMatchObject({ status: "PENDING", startsAt: new Date(tomorrowAt("10:00")) });

    // Someone else can now take 09:00.
    const other = await bookAppointment({ petId: world.pets.bella, clinicId: world.clinicA, startsAt: tomorrowAt("09:00"), reason: "Check-up" });
    expect(other.ok).toBe(true);
  });

  it("TC-32 / TC-34 lists the owner's appointments and cancels one", async () => {
    signInAs(world.actors.owner);
    const mine = await listMyAppointments();
    expect(mine.length).toBeGreaterThanOrEqual(2);
    const target = mine.find((a) => a.status === "PENDING")!;
    expect(await cancelMyAppointment(target.id, "No longer needed")).toEqual({ ok: true });
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id: target.id } })).status).toBe("CANCELLED");
  });

  it("refuses owner changes less than 2 hours before the appointment", async () => {
    const soon = await prisma.appointment.create({
      data: {
        petId: world.pets.rex,
        ownerId: world.actors.owner.userId,
        clinicId: world.clinicA,
        startsAt: new Date(Date.now() + 60 * 60_000),
        endsAt: new Date(Date.now() + 90 * 60_000),
        reason: "Soon",
      },
    });
    signInAs(world.actors.owner);
    expect((await cancelMyAppointment(soon.id)).ok).toBe(false);
    expect((await rescheduleMyAppointment(soon.id, tomorrowAt("11:00"))).ok).toBe(false);
  });

  it("TC-36 rejects status changes from owners, other clinics and impossible transitions", async () => {
    signInAs(world.actors.owner);
    const booked = await bookAppointment({ petId: world.pets.rex, clinicId: world.clinicA, startsAt: tomorrowAt("12:00"), reason: "Check-up" });
    if (!booked.ok) throw new Error(booked.message);

    for (const actor of [world.actors.owner, world.actors.assistantB, world.actors.vetB]) {
      signInAs(actor);
      expect(await changeAppointmentStatus(world.clinicA, booked.appointmentId, "CONFIRMED")).toMatchObject({ ok: false });
      // Using their own clinic's id with another clinic's appointment finds nothing.
      expect(await changeAppointmentStatus(world.clinicB, booked.appointmentId, "CONFIRMED")).toMatchObject({ ok: false });
    }
    signInAs(world.actors.vetA);
    expect(await changeAppointmentStatus(world.clinicA, booked.appointmentId, "COMPLETED")).toMatchObject({ ok: false });
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id: booked.appointmentId } })).status).toBe("PENDING");
  });
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("AI features", () => {
  it("TC-62 summarises only the records the vet may see, without the owner's or pet's identity", async () => {
    signInAs(world.actors.vetA);
    expect(await summarisePetHistory(world.clinicA, world.pets.rex)).toEqual({ ok: true, text: "Draft summary" });
    expect(ai.requests).toHaveLength(1);
    const sent = ai.requests[0].messages[0].content;
    expect(sent).toContain("Limping on the left foreleg");
    expect(sent).toContain("Rabies");
    const owner = await prisma.user.findUniqueOrThrow({ where: { id: world.actors.owner.userId } });
    expect(sent).not.toContain(owner.email);
    expect(sent).not.toContain(owner.name);
    expect(sent).not.toContain("Rex");
    expect(ai.requests[0].system).toBe(HEALTH_SUMMARY_PROMPT);
  });

  it("TC-61 refuses summaries to vets without access, assistants, admins and owners, without calling the AI", async () => {
    for (const [actor, clinicId] of [
      [world.actors.vetB, world.clinicB],
      [world.actors.assistantB, world.clinicB],
      [world.actors.clinicAdminA, world.clinicA],
      [world.actors.owner, world.clinicA],
    ] as const) {
      signInAs(actor);
      expect((await summarisePetHistory(clinicId, world.pets.rex)).ok).toBe(false);
    }
    expect(ai.requests).toHaveLength(0);
  });

  it("TC-64 handles an unavailable or failing AI service with a plain message", async () => {
    signInAs(world.actors.vetA);
    ai.next = { ok: false, reason: "ERROR" };
    expect(await summarisePetHistory(world.clinicA, world.pets.rex)).toEqual({
      ok: false,
      message: "The assistant could not respond. Please try again later.",
    });
    ai.configured = false;
    signInAs(world.actors.owner);
    expect(await askPetCareAssistant([{ role: "user", content: "How often should I walk my dog?" }])).toEqual({
      ok: false,
      message: "The AI assistant is not available at the moment.",
    });
  });

  it("TC-59 / TC-60 sends owner questions with the safety instructions and only recent, length-limited history", async () => {
    signInAs(world.actors.owner);
    const history = Array.from({ length: 12 }, (_, i) => ({
      role: (i % 2 ? "assistant" : "user") as "user" | "assistant",
      content: `message ${i} ${"x".repeat(3000)}`,
    }));
    expect(await askPetCareAssistant(history)).toEqual({ ok: true, text: "Draft summary" });
    const request = ai.requests[0];
    expect(request.system).toBe(PET_CARE_ASSISTANT_PROMPT);
    expect(request.messages).toHaveLength(8);
    expect(request.messages[0].content.startsWith("message 4")).toBe(true);
    expect(Math.max(...request.messages.map((m) => m.content.length))).toBeLessThanOrEqual(2000);
  });
});
