/**
 * Demonstration data. ALL people, clinics, pets and clinical notes here are
 * fictional and exist only to demonstrate the system.
 *
 *   npx prisma db seed
 *
 * The seed is repeatable: every record has a fixed id and is upserted, so
 * running it again updates the demo records instead of duplicating them.
 * It never deletes data. It refuses to run in production.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient, type AppointmentStatus } from "../src/generated/prisma/client";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to load demonstration accounts in production.");
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

/** Development-only password shared by all demo accounts. Never use it anywhere real. */
const DEMO_PASSWORD = "DemoPass123";

/** Fixed, valid UUIDs so the seed can upsert the same rows every time. */
const id = (group: number, n: number) =>
  `00000000-0000-4000-8${String(group).padStart(3, "0")}-${String(n).padStart(12, "0")}`;

const CLINIC = { kandy: id(1, 1), katugastota: id(1, 2), peradeniya: id(1, 3) };
const USER = {
  platformAdmin: id(2, 1),
  clinicAdmin1: id(2, 2),
  clinicAdmin2: id(2, 3),
  vet1: id(2, 4),
  vet2: id(2, 5),
  assistant1: id(2, 6),
  assistant2: id(2, 7),
  owner1: id(2, 8),
  owner2: id(2, 9),
};
const PET = { max: id(3, 1), bella: id(3, 2), milo: id(3, 3), bruno: id(3, 4), luna: id(3, 5) };

// --- Dates (Sri Lanka time, UTC+05:30) ---------------------------------------

const DAY = 86_400_000;
const today = new Date(new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10)); // local date at 00:00Z

/** A weekday (Mon-Fri) about `offsetDays` from today, at a local time "HH:MM". */
function slot(offsetDays: number, hhmm: string): Date {
  let d = new Date(today.getTime() + offsetDays * DAY);
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d = new Date(d.getTime() + (offsetDays >= 0 ? DAY : -DAY)); // full-day hours only
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(d.getTime() + (h * 60 + m - 330) * 60_000);
}
const dateOnly = (offsetDays: number) => new Date(today.getTime() + offsetDays * DAY);

// --- Seed steps -----------------------------------------------------------------

async function seedUsers() {
  const hash = await hashPassword(DEMO_PASSWORD);
  const users = [
    { id: USER.platformAdmin, name: "Demo Platform Admin", email: "admin@example.com", role: "PLATFORM_ADMIN" },
    { id: USER.clinicAdmin1, name: "Demo Clinic Admin 1", email: "clinicadmin1@example.com", role: "CLINIC_STAFF" },
    { id: USER.clinicAdmin2, name: "Demo Clinic Admin 2", email: "clinicadmin2@example.com", role: "CLINIC_STAFF" },
    { id: USER.vet1, name: "Dr Demo Vet 1", email: "vet1@example.com", role: "CLINIC_STAFF" },
    { id: USER.vet2, name: "Dr Demo Vet 2", email: "vet2@example.com", role: "CLINIC_STAFF" },
    { id: USER.assistant1, name: "Demo Clinic Assistant 1", email: "assistant1@example.com", role: "CLINIC_STAFF" },
    { id: USER.assistant2, name: "Demo Clinic Assistant 2", email: "assistant2@example.com", role: "CLINIC_STAFF" },
    { id: USER.owner1, name: "Demo Pet Owner 1", email: "owner1@example.com", role: "PET_OWNER", phoneNumber: "+94 70 000 0001" },
    { id: USER.owner2, name: "Demo Pet Owner 2", email: "owner2@example.com", role: "PET_OWNER", phoneNumber: "+94 70 000 0002" },
  ] as const;

  for (const u of users) {
    const data = {
      name: u.name,
      email: u.email,
      role: u.role,
      accountStatus: "ACTIVE" as const,
      emailVerified: true,
      phoneNumber: "phoneNumber" in u ? u.phoneNumber : null,
    };
    await prisma.user.upsert({ where: { id: u.id }, create: { id: u.id, ...data }, update: data });
    // Email/password credential in the format Better Auth expects.
    await prisma.account.upsert({
      where: { id: u.id },
      create: { id: u.id, userId: u.id, accountId: u.id, providerId: "credential", password: hash },
      update: { password: hash },
    });
  }
}

async function seedClinics() {
  const clinics = [
    {
      id: CLINIC.kandy,
      slug: "kandy-veterinary-care-centre",
      name: "Kandy Veterinary Care Centre",
      description: "Fictional demonstration clinic offering general veterinary care for dogs, cats and small pets.",
      addressLine: "No. 10, Demo Road (fictional address)",
      city: "Kandy",
      phoneNumber: "+94 81 000 0101",
      email: "kandy.clinic@example.com",
      latitude: 7.2906,
      longitude: 80.6337,
    },
    {
      id: CLINIC.katugastota,
      slug: "katugastota-pet-care-clinic",
      name: "Katugastota Pet Care Clinic",
      description: "Fictional demonstration clinic for routine check-ups, vaccinations and follow-up care.",
      addressLine: "No. 25, Sample Street (fictional address)",
      city: "Katugastota",
      phoneNumber: "+94 81 000 0202",
      email: "katugastota.clinic@example.com",
      latitude: 7.3305,
      longitude: 80.6235,
    },
    {
      id: CLINIC.peradeniya,
      slug: "peradeniya-animal-healthcare-centre",
      name: "Peradeniya Animal Healthcare Centre",
      description: "Fictional demonstration clinic providing general animal healthcare.",
      addressLine: "No. 5, Example Lane (fictional address)",
      city: "Peradeniya",
      phoneNumber: "+94 81 000 0303",
      email: "peradeniya.clinic@example.com",
      latitude: 7.2667,
      longitude: 80.5953,
    },
  ];
  const services = [
    ["General consultation", "Health check and examination."],
    ["Vaccination", "Routine vaccinations and boosters."],
    ["Follow-up visit", "Review after earlier treatment."],
    ["Deworming and parasite control", null],
  ] as const;

  for (const c of clinics) {
    const data = { ...c, status: "ACTIVE" as const, appointmentSlotMinutes: 30 };
    await prisma.clinic.upsert({ where: { id: c.id }, create: data, update: data });
    for (const [name, description] of services) {
      await prisma.clinicService.upsert({
        where: { clinicId_name: { clinicId: c.id, name } },
        create: { clinicId: c.id, name, description },
        update: { description, isActive: true },
      });
    }
    // Monday-Friday 08:30-17:00, Saturday 09:00-13:00, closed on Sunday.
    for (let day = 1; day <= 6; day++) {
      const hours = day === 6 ? { opensAt: "09:00", closesAt: "13:00" } : { opensAt: "08:30", closesAt: "17:00" };
      await prisma.clinicOpeningHours.upsert({
        where: { clinicId_dayOfWeek: { clinicId: c.id, dayOfWeek: day } },
        create: { clinicId: c.id, dayOfWeek: day, ...hours },
        update: hours,
      });
    }
  }

  const staff = [
    [USER.clinicAdmin1, CLINIC.kandy, "CLINIC_ADMIN"],
    [USER.vet1, CLINIC.kandy, "VET"],
    [USER.assistant1, CLINIC.kandy, "ASSISTANT"],
    [USER.clinicAdmin2, CLINIC.katugastota, "CLINIC_ADMIN"],
    [USER.vet2, CLINIC.katugastota, "VET"],
    [USER.assistant2, CLINIC.katugastota, "ASSISTANT"],
  ] as const;
  for (const [userId, clinicId, role] of staff) {
    await prisma.clinicStaff.upsert({
      where: { userId_clinicId_role: { userId, clinicId, role } },
      create: { userId, clinicId, role },
      update: { status: "ACTIVE" },
    });
  }
}

async function seedPets() {
  const pets = [
    { id: PET.max, ownerId: USER.owner1, name: "Max", species: "DOG", breed: "Labrador Retriever", sex: "MALE", dateOfBirth: new Date("2021-03-14"), colour: "Yellow", weightKg: 31.5, microchipNumber: "DEMO-000000001" },
    { id: PET.bella, ownerId: USER.owner1, name: "Bella", species: "DOG", breed: "Golden Retriever", sex: "FEMALE", dateOfBirth: new Date("2022-07-02"), colour: "Golden", weightKg: 27.0, microchipNumber: null },
    { id: PET.milo, ownerId: USER.owner2, name: "Milo", species: "CAT", breed: "Domestic Shorthair", sex: "MALE", dateOfBirth: new Date("2020-11-20"), colour: "Grey tabby", weightKg: 4.6, microchipNumber: null },
    { id: PET.bruno, ownerId: USER.owner2, name: "Bruno", species: "DOG", breed: "German Shepherd", sex: "MALE", dateOfBirth: new Date("2019-05-08"), colour: "Black and tan", weightKg: 36.2, microchipNumber: "DEMO-000000004" },
    { id: PET.luna, ownerId: USER.owner1, name: "Luna", species: "CAT", breed: "Persian", sex: "FEMALE", dateOfBirth: new Date("2023-01-30"), colour: "White", weightKg: 3.9, microchipNumber: null },
  ] as const;
  for (const p of pets) {
    const data = { ...p, notes: "Fictional demonstration pet.", isActive: true };
    await prisma.pet.upsert({ where: { id: p.id }, create: data, update: data });
  }
}

async function seedAppointmentsAndRecords() {
  const appts = [
    // APPT-001: Max at Kandy, completed two weeks ago (with consultation CONS-001).
    { n: 1, petId: PET.max, ownerId: USER.owner1, clinicId: CLINIC.kandy, vetId: USER.vet1, startsAt: slot(-14, "10:00"), reason: "General consultation", status: "COMPLETED" },
    // APPT-002: Bella at Kandy, completed (vaccination visit, CONS-002).
    { n: 2, petId: PET.bella, ownerId: USER.owner1, clinicId: CLINIC.kandy, vetId: USER.vet1, startsAt: slot(-30, "11:00"), reason: "Vaccination appointment", status: "COMPLETED" },
    // APPT-003: Milo at Katugastota, completed (CONS-003).
    { n: 3, petId: PET.milo, ownerId: USER.owner2, clinicId: CLINIC.katugastota, vetId: USER.vet2, startsAt: slot(-21, "09:30"), reason: "General consultation", status: "COMPLETED" },
    // APPT-004: Bruno at Katugastota, upcoming confirmed follow-up.
    { n: 4, petId: PET.bruno, ownerId: USER.owner2, clinicId: CLINIC.katugastota, vetId: USER.vet2, startsAt: slot(3, "14:00"), reason: "Follow-up consultation", status: "CONFIRMED" },
    // APPT-005: Luna at Peradeniya, upcoming request awaiting confirmation.
    { n: 5, petId: PET.luna, ownerId: USER.owner1, clinicId: CLINIC.peradeniya, vetId: null, startsAt: slot(5, "10:30"), reason: "General consultation", status: "PENDING" },
    // Extra: Max upcoming pending request at Kandy, for clinic staff to confirm in the demo.
    { n: 6, petId: PET.max, ownerId: USER.owner1, clinicId: CLINIC.kandy, vetId: null, startsAt: slot(2, "09:00"), reason: "Skin irritation on front paw", status: "PENDING" },
    // Extra: Bruno's earlier visit at Katugastota (CONS-004 follow-up source).
    { n: 7, petId: PET.bruno, ownerId: USER.owner2, clinicId: CLINIC.katugastota, vetId: USER.vet2, startsAt: slot(-10, "15:00"), reason: "Limping on back leg", status: "COMPLETED" },
  ] as const;

  for (const a of appts) {
    const apptId = id(4, a.n);
    const data = {
      petId: a.petId,
      ownerId: a.ownerId,
      clinicId: a.clinicId,
      vetId: a.vetId,
      startsAt: a.startsAt,
      endsAt: new Date(a.startsAt.getTime() + 30 * 60_000),
      reason: a.reason,
      status: a.status,
    };
    await prisma.appointment.upsert({ where: { id: apptId }, create: { id: apptId, ...data }, update: data });

    // Status history: booked by the owner, then changed by clinic staff.
    const changedBy = a.vetId ?? a.ownerId;
    type Step = { k: number; from: AppointmentStatus | null; to: AppointmentStatus; by: string };
    const history: Step[] = [{ k: 1, from: null, to: "PENDING", by: a.ownerId }];
    if (a.status !== "PENDING") history.push({ k: 2, from: "PENDING", to: "CONFIRMED", by: changedBy });
    if (a.status === "COMPLETED") history.push({ k: 3, from: "CONFIRMED", to: "COMPLETED", by: changedBy });
    for (const h of history) {
      const hid = id(5, a.n * 10 + h.k);
      const row = { appointmentId: apptId, fromStatus: h.from, toStatus: h.to, changedById: h.by, createdAt: new Date(a.startsAt.getTime() - (4 - h.k) * DAY) };
      await prisma.appointmentStatusHistory.upsert({ where: { id: hid }, create: { id: hid, ...row }, update: row });
    }
  }

  const note = " (Fictional demonstration record.)";
  const consultations = [
    { n: 1, petId: PET.max, clinicId: CLINIC.kandy, vetId: USER.vet1, appt: 1, date: slot(-14, "10:00"), presentingComplaint: "Annual health examination", observations: "Alert and active. Coat in good condition. Mild tartar on back teeth." + note, assessment: "Healthy adult dog. Early dental tartar.", treatment: "No treatment needed today.", medicationNotes: null, followUpNotes: "Brush teeth regularly. Dental check at next annual visit.", weightKg: 31.5, temperatureC: 38.6 },
    { n: 2, petId: PET.bella, clinicId: CLINIC.kandy, vetId: USER.vet1, appt: 2, date: slot(-30, "11:00"), presentingComplaint: "Vaccination visit", observations: "Healthy on examination before vaccination." + note, assessment: "Fit for vaccination.", treatment: "DHPPi booster given (see vaccination record).", medicationNotes: null, followUpNotes: "Watch for mild tiredness for 24 hours.", weightKg: 27.0, temperatureC: 38.4 },
    { n: 3, petId: PET.milo, clinicId: CLINIC.katugastota, vetId: USER.vet2, appt: 3, date: slot(-21, "09:30"), presentingComplaint: "General health examination", observations: "Slightly overweight. Otherwise normal examination." + note, assessment: "Healthy cat, body condition above ideal.", treatment: "Diet advice given.", medicationNotes: null, followUpNotes: "Weigh again in three months.", weightKg: 4.6, temperatureC: 38.7 },
    { n: 4, petId: PET.bruno, clinicId: CLINIC.katugastota, vetId: USER.vet2, appt: 7, date: slot(-10, "15:00"), presentingComplaint: "Limping on left back leg for two days", observations: "Mild lameness, left hind leg. No swelling found." + note, assessment: "Suspected minor soft-tissue strain.", treatment: "Rest advised.", medicationNotes: "Pain relief prescribed for five days (demo entry).", followUpNotes: "Follow-up visit booked to recheck the leg.", weightKg: 36.2, temperatureC: 38.8 },
  ];
  for (const c of consultations) {
    const cid = id(6, c.n);
    const data = {
      petId: c.petId,
      clinicId: c.clinicId,
      vetId: c.vetId,
      appointmentId: id(4, c.appt),
      consultationDate: c.date,
      presentingComplaint: c.presentingComplaint,
      observations: c.observations,
      assessment: c.assessment,
      treatment: c.treatment,
      medicationNotes: c.medicationNotes,
      followUpNotes: c.followUpNotes,
      weightKg: c.weightKg,
      temperatureC: c.temperatureC,
    };
    await prisma.consultation.upsert({ where: { id: cid }, create: { id: cid, ...data }, update: data });
  }

  // Due dates are relative to today so reminders show as upcoming or overdue.
  const vaccinations = [
    { n: 1, petId: PET.max, clinicId: CLINIC.kandy, by: USER.vet1, vaccineName: "Rabies", administeredOn: dateOnly(-345), nextDueOn: dateOnly(20) },
    { n: 2, petId: PET.bella, clinicId: CLINIC.kandy, by: USER.vet1, vaccineName: "DHPPi", administeredOn: dateOnly(-30), nextDueOn: dateOnly(335) },
    { n: 3, petId: PET.milo, clinicId: CLINIC.katugastota, by: USER.vet2, vaccineName: "Tricat (FVRCP)", administeredOn: dateOnly(-375), nextDueOn: dateOnly(-10) },
    { n: 4, petId: PET.bruno, clinicId: CLINIC.katugastota, by: USER.vet2, vaccineName: "Rabies", administeredOn: dateOnly(-360), nextDueOn: dateOnly(5) },
    { n: 5, petId: PET.bella, clinicId: CLINIC.kandy, by: USER.vet1, vaccineName: "Rabies", administeredOn: dateOnly(-200), nextDueOn: dateOnly(165) },
  ];
  for (const v of vaccinations) {
    const vid = id(7, v.n);
    const data = {
      petId: v.petId,
      clinicId: v.clinicId,
      administeredById: v.by,
      vaccineName: v.vaccineName,
      administeredOn: v.administeredOn,
      nextDueOn: v.nextDueOn,
      batchNumber: `DEMO-B${v.n.toString().padStart(3, "0")}`,
      dosage: "1 ml",
      notes: "Fictional demonstration record.",
    };
    await prisma.vaccination.upsert({ where: { id: vid }, create: { id: vid, ...data }, update: data });
  }
}

async function seedConsentsAndNotifications() {
  // CONSENT-001: Max's records shared with Katugastota (active, full history).
  // CONSENT-002: Milo's records were shared with Kandy, then withdrawn by the owner.
  const consents = [
    { n: 1, petId: PET.max, ownerId: USER.owner1, clinicId: CLINIC.katugastota, scope: "FULL_HISTORY", status: "ACTIVE", grantedAt: new Date(today.getTime() - 7 * DAY), withdrawnAt: null },
    { n: 2, petId: PET.milo, ownerId: USER.owner2, clinicId: CLINIC.kandy, scope: "VACCINATIONS_ONLY", status: "WITHDRAWN", grantedAt: new Date(today.getTime() - 20 * DAY), withdrawnAt: new Date(today.getTime() - 5 * DAY) },
  ] as const;
  for (const c of consents) {
    const cid = id(8, c.n);
    const data = { petId: c.petId, ownerId: c.ownerId, clinicId: c.clinicId, scope: c.scope, status: c.status, grantedAt: c.grantedAt, withdrawnAt: c.withdrawnAt, expiresAt: null };
    await prisma.recordSharingConsent.upsert({ where: { id: cid }, create: { id: cid, ...data }, update: data });
  }

  // Sample notifications. Marked SENT without sending any real email.
  const notifications = [
    { n: 1, userId: USER.owner2, type: "APPOINTMENT_CONFIRMED", subject: "Appointment confirmed", message: "Katugastota Pet Care Clinic has confirmed Bruno's follow-up appointment.", relatedEntityId: id(4, 4) },
    { n: 2, userId: USER.owner1, type: "APPOINTMENT_BOOKED", subject: "Appointment request received", message: "Your appointment request for Luna at Peradeniya Animal Healthcare Centre has been sent.", relatedEntityId: id(4, 5) },
    { n: 3, userId: USER.owner2, type: "VACCINATION_REMINDER", subject: "Milo's vaccination is overdue", message: "Milo's Tricat (FVRCP) vaccination is overdue. Book an appointment with your clinic.", relatedEntityId: PET.milo },
    { n: 4, userId: USER.owner1, type: "CONSENT_GRANTED", subject: "Record sharing turned on", message: "Katugastota Pet Care Clinic can now view Max's health records from other clinics.", relatedEntityId: id(8, 1) },
  ] as const;
  for (const m of notifications) {
    const nid = id(9, m.n);
    const data = { userId: m.userId, type: m.type, subject: m.subject, message: m.message, relatedEntityId: m.relatedEntityId, deliveryStatus: "SENT" as const, sentAt: new Date() };
    await prisma.notification.upsert({ where: { id: nid }, create: { id: nid, ...data }, update: { subject: m.subject, message: m.message } });
  }
}

async function main() {
  await seedUsers();
  await seedClinics();
  await seedPets();
  await seedAppointmentsAndRecords();
  await seedConsentsAndNotifications();
  console.log("Demonstration data ready. All accounts use the development-only password:", DEMO_PASSWORD);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
