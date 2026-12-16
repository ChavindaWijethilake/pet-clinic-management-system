/** Display formatting in Sri Lanka time. */

const TIME_ZONE = "Asia/Colombo";

export function formatDateTime(value: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatDate(value: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

/** Date-only columns are stored at UTC midnight, so format them in UTC. */
export function formatDateOnly(value: Date | string | null | undefined): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatTime(value: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

/** "YYYY-MM-DD" for a date-only value, for use in <input type="date">. */
export function toDateInput(value: Date | string | null | undefined): string {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export function ageFrom(dateOfBirth: Date | string | null | undefined, now = new Date()): string {
  if (!dateOfBirth) return "Age unknown";
  const dob = new Date(dateOfBirth);
  let months = (now.getUTCFullYear() - dob.getUTCFullYear()) * 12 + (now.getUTCMonth() - dob.getUTCMonth());
  if (now.getUTCDate() < dob.getUTCDate()) months -= 1;
  if (months < 0) return "Age unknown";
  if (months < 12) return `${months} month${months === 1 ? "" : "s"}`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"}`;
}

const LABELS: Record<string, string> = {
  DOG: "Dog",
  CAT: "Cat",
  BIRD: "Bird",
  RABBIT: "Rabbit",
  OTHER: "Other",
  MALE: "Male",
  FEMALE: "Female",
  UNKNOWN: "Unknown",
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
  ACTIVE: "Active",
  WITHDRAWN: "Withdrawn",
  EXPIRED: "Expired",
  SUSPENDED: "Suspended",
  DEACTIVATED: "Deactivated",
  INACTIVE: "Inactive",
  CLINIC_ADMIN: "Clinic administrator",
  VET: "Veterinarian",
  ASSISTANT: "Assistant",
  PLATFORM_ADMIN: "Platform administrator",
  PET_OWNER: "Pet owner",
  CLINIC_STAFF: "Clinic staff",
  FULL_HISTORY: "Full health history",
  VACCINATIONS_ONLY: "Vaccinations only",
};

export function label(value: string): string {
  return LABELS[value] ?? value.charAt(0) + value.slice(1).toLowerCase().replaceAll("_", " ");
}

export const STATUS_TONE: Record<string, "neutral" | "brand" | "success" | "warning" | "danger"> = {
  PENDING: "warning",
  CONFIRMED: "brand",
  COMPLETED: "success",
  CANCELLED: "neutral",
  NO_SHOW: "danger",
  ACTIVE: "success",
  WITHDRAWN: "neutral",
  EXPIRED: "neutral",
  SUSPENDED: "danger",
  INACTIVE: "neutral",
  DEACTIVATED: "danger",
};
