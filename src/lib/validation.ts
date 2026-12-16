import { z } from "zod";

/**
 * Validation schemas shared by forms and server actions.
 * The server always re-validates; client-side checks only improve usability.
 */

const trimmed = (max: number) => z.string().trim().max(max, `Must be ${max} characters or fewer`);
const required = (label: string, max: number) =>
  trimmed(max).min(1, `${label} is required`);
const optionalText = (max: number) =>
  trimmed(max)
    .optional()
    .transform((v) => (v ? v : undefined));

/** A number from a form field; an empty field means "not given" rather than 0. */
const optionalNumber = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), schema.optional());

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number")
  .optional()
  .or(z.literal("").transform(() => undefined));

const isoDate = z.iso.date({ message: "Enter a valid date" });
const hhmm = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Use HH:MM format");

// --- Accounts --------------------------------------------------------------

/** Trimmed and lower-cased before the format check, so pasted addresses with spaces still work. */
const emailField = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/[0-9]/, "Password must contain a number");

export const registerSchema = z
  .object({
    name: required("Full name", 100),
    email: emailField,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

export const profileSchema = z.object({
  name: required("Full name", 100),
  phoneNumber: phone,
});

// --- Clinics ---------------------------------------------------------------

export const clinicSchema = z.object({
  name: required("Clinic name", 120),
  description: optionalText(1000),
  addressLine: required("Address", 200),
  city: required("City", 80),
  phoneNumber: phone,
  email: z.string().trim().pipe(z.union([z.literal("").transform(() => undefined), z.email("Enter a valid email address")])).optional(),
  latitude: optionalNumber(z.coerce.number().min(-90).max(90)),
  longitude: optionalNumber(z.coerce.number().min(-180).max(180)),
  appointmentSlotMinutes: z.coerce.number().int().min(10).max(120).default(30),
});

export const openingHoursSchema = z
  .array(
    z
      .object({ dayOfWeek: z.number().int().min(0).max(6), opensAt: hhmm, closesAt: hhmm })
      .refine((h) => h.opensAt < h.closesAt, { message: "Closing time must be after opening time" }),
  )
  .refine((list) => new Set(list.map((h) => h.dayOfWeek)).size === list.length, {
    message: "Each day may appear only once",
  });

export const clinicServiceSchema = z.object({
  name: required("Service name", 100),
  description: optionalText(300),
});

export const staffMemberSchema = z.object({
  name: required("Full name", 100),
  email: emailField,
  role: z.enum(["CLINIC_ADMIN", "VET", "ASSISTANT"]),
  temporaryPassword: passwordSchema,
});

// --- Pets ------------------------------------------------------------------

export const petSchema = z.object({
  name: required("Pet name", 60),
  species: z.enum(["DOG", "CAT", "BIRD", "RABBIT", "OTHER"], { message: "Choose a species" }),
  breed: optionalText(60),
  dateOfBirth: isoDate
    .optional()
    .or(z.literal("").transform(() => undefined))
    .refine((d) => !d || new Date(d) <= new Date(), "Date of birth cannot be in the future"),
  sex: z.enum(["MALE", "FEMALE", "UNKNOWN"]).default("UNKNOWN"),
  colour: optionalText(40),
  weightKg: optionalNumber(z.coerce.number().positive("Weight must be positive").max(200)),
  microchipNumber: optionalText(30),
  notes: optionalText(1000),
});

// --- Appointments ----------------------------------------------------------

export const bookAppointmentSchema = z.object({
  petId: z.uuid("Choose a pet"),
  clinicId: z.uuid("Choose a clinic"),
  startsAt: z.iso.datetime({ message: "Choose a time slot" }),
  reason: required("Reason for visit", 300),
});

export const rescheduleSchema = z.object({
  appointmentId: z.uuid(),
  startsAt: z.iso.datetime({ message: "Choose a new time slot" }),
});

export const cancelSchema = z.object({
  appointmentId: z.uuid(),
  reason: optionalText(300),
});

export const statusChangeSchema = z.object({
  appointmentId: z.uuid(),
  status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]),
  reason: optionalText(300),
});

// --- Healthcare records ----------------------------------------------------

export const consultationSchema = z.object({
  petId: z.uuid(),
  appointmentId: z.uuid().optional().or(z.literal("").transform(() => undefined)),
  presentingComplaint: required("Presenting complaint", 500),
  observations: optionalText(4000),
  assessment: optionalText(4000),
  treatment: optionalText(4000),
  medicationNotes: optionalText(2000),
  followUpNotes: optionalText(2000),
  weightKg: optionalNumber(z.coerce.number().positive().max(200)),
  temperatureC: optionalNumber(z.coerce.number().min(30).max(45)),
});

export const vaccinationSchema = z
  .object({
    petId: z.uuid(),
    vaccineName: required("Vaccine name", 100),
    administeredOn: isoDate.refine((d) => new Date(d) <= new Date(), "Date cannot be in the future"),
    batchNumber: optionalText(50),
    dosage: optionalText(50),
    nextDueOn: isoDate.optional().or(z.literal("").transform(() => undefined)),
    notes: optionalText(1000),
  })
  .refine((v) => !v.nextDueOn || v.nextDueOn > v.administeredOn, {
    path: ["nextDueOn"],
    message: "Next due date must be after the date given",
  });

// --- Consent ---------------------------------------------------------------

export const grantConsentSchema = z.object({
  petId: z.uuid(),
  clinicId: z.uuid("Choose a clinic"),
  scope: z.enum(["FULL_HISTORY", "VACCINATIONS_ONLY"]).default("FULL_HISTORY"),
  expiresOn: isoDate
    .optional()
    .or(z.literal("").transform(() => undefined))
    .refine((d) => !d || new Date(d) > new Date(), "Expiry date must be in the future"),
});

export const withdrawConsentSchema = z.object({ consentId: z.uuid() });

/** Turns Zod issues into { field: message } for displaying next to form inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
