/**
 * Dog-registration preparation checklist.
 * This only organises information the owner already keeps on the platform.
 * It does not decide legal requirements, issue numbers, or contact any authority.
 */

export type CheckStatus = "COMPLETE" | "MISSING" | "ATTENTION";

export interface CheckItem {
  key: string;
  label: string;
  value: string | null;
  status: CheckStatus;
  help?: string;
}

export interface DogPrepInput {
  owner: { name: string; email: string; phoneNumber: string | null };
  dog: {
    name: string;
    breed: string | null;
    sex: string;
    dateOfBirth: Date | null;
    colour: string | null;
    microchipNumber: string | null;
  };
  /** Rabies vaccinations, any order. */
  rabies: { administeredOn: Date; nextDueOn: Date | null; clinicName: string }[];
  today?: Date;
}

const fmt = (d: Date) => d.toISOString().slice(0, 10);

export function buildDogChecklist(input: DogPrepInput): CheckItem[] {
  const today = input.today ?? new Date();
  const item = (key: string, label: string, value: string | null | undefined, help?: string): CheckItem => ({
    key,
    label,
    value: value?.trim() ? value.trim() : null,
    status: value?.trim() ? "COMPLETE" : "MISSING",
    help,
  });

  const items: CheckItem[] = [
    item("ownerName", "Owner's full name", input.owner.name),
    item("ownerPhone", "Owner's phone number", input.owner.phoneNumber, "Add it on your Account page."),
    item("ownerEmail", "Owner's email address", input.owner.email),
    item("dogName", "Dog's name", input.dog.name),
    item("breed", "Breed (or 'mixed')", input.dog.breed, "Add it on the pet's Edit page."),
    {
      key: "sex",
      label: "Sex",
      value: input.dog.sex === "UNKNOWN" ? null : input.dog.sex === "MALE" ? "Male" : "Female",
      status: input.dog.sex === "UNKNOWN" ? "MISSING" : "COMPLETE",
      help: "Add it on the pet's Edit page.",
    },
    item("dob", "Date of birth (approximate is fine)", input.dog.dateOfBirth ? fmt(input.dog.dateOfBirth) : null, "Add it on the pet's Edit page."),
    item("colour", "Colour and markings", input.dog.colour, "Add it on the pet's Edit page."),
    item("microchip", "Microchip number (if the dog has one)", input.dog.microchipNumber, "Only needed if your dog is microchipped."),
  ];

  // Rabies vaccination: the most recent dose, and whether its due date has passed.
  const latest = [...input.rabies].sort((a, b) => b.administeredOn.getTime() - a.administeredOn.getTime())[0];
  if (!latest) {
    items.push({
      key: "rabies",
      label: "Rabies vaccination record",
      value: null,
      status: "MISSING",
      help: "No rabies vaccination has been recorded by a clinic on this platform.",
    });
  } else {
    const overdue = latest.nextDueOn !== null && latest.nextDueOn < today;
    items.push({
      key: "rabies",
      label: "Rabies vaccination record",
      value: `Given ${fmt(latest.administeredOn)} at ${latest.clinicName}${latest.nextDueOn ? `; next due ${fmt(latest.nextDueOn)}` : ""}`,
      status: overdue ? "ATTENTION" : "COMPLETE",
      help: overdue ? "The next dose is overdue. Book a vaccination appointment." : undefined,
    });
  }
  return items;
}

export function checklistProgress(items: CheckItem[]) {
  const complete = items.filter((i) => i.status === "COMPLETE").length;
  // The microchip is optional, so it does not block "ready".
  const blocking = items.filter((i) => i.status !== "COMPLETE" && i.key !== "microchip").length;
  return { complete, total: items.length, ready: blocking === 0 };
}
