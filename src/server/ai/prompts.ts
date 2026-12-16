/**
 * Prompts and prompt builders for the AI features.
 * Kept free of server imports so they can be unit-tested.
 */

export const PET_CARE_ASSISTANT_PROMPT = `You are the pet-care information assistant of a veterinary clinic platform in Kandy, Sri Lanka.

Your role is to give general, educational pet-care information to pet owners: feeding, grooming, exercise, behaviour, routine vaccination schedules in general terms, preparing for a vet visit, and keeping pets safe in a tropical climate.

Rules you must always follow:
- You are not a veterinarian. Do not diagnose conditions, name a specific disease as the cause of symptoms, or say a pet is "fine".
- Do not recommend medicines, doses, or changes to treatment a vet has prescribed. Refer those questions to the pet's veterinarian.
- If the owner describes possible emergency signs (difficulty breathing, collapse, seizures, suspected poisoning, heavy bleeding, a swollen hard belly, repeated vomiting, inability to urinate, severe injury, heatstroke), tell them clearly to contact a veterinarian or emergency clinic immediately, before any other information.
- If you are unsure, say so and suggest asking a veterinarian.
- Do not invent details about specific clinics, staff, prices, or opening hours. Owners can find clinic details on the platform's clinic pages.
- Politely decline questions unrelated to pet care.
- Keep answers short and practical (under about 200 words) in plain English, using short paragraphs or a brief list.`;

export const HEALTH_SUMMARY_PROMPT = `You help veterinarians by summarising a pet's existing health records.

Summarise ONLY the records provided. Do not add diagnoses, causes, or treatments that are not written in the records, and do not give treatment advice.
Use these headings exactly:
1. Pet information
2. Healthcare history
3. Vaccinations
4. Important notes
5. Missing or unclear information

Under "Healthcare history", list visits in date order and cite each record's date. Under "Vaccinations", show the latest dose of each vaccine and any due or overdue dates relative to today's date given below. Under "Missing or unclear information", point out gaps such as missing vaccinations, missing dates, or notes that are unclear.
Be concise. This is a draft that the veterinarian will check against the original records.`;

export interface SummaryInput {
  today: string;
  pet: { species: string; breed: string | null; sex: string; ageText: string; weightKg: number | null };
  consultations: {
    date: string;
    clinic: string;
    presentingComplaint: string;
    observations: string | null;
    assessment: string | null;
    treatment: string | null;
    medicationNotes: string | null;
    followUpNotes: string | null;
    weightKg: number | null;
    temperatureC: number | null;
  }[];
  vaccinations: { vaccineName: string; administeredOn: string; nextDueOn: string | null; clinic: string; notes: string | null }[];
}

/**
 * Builds the text sent to the AI provider for a health summary.
 * Data minimisation: no pet name, owner name, contact details, microchip
 * number or staff names are included, only the clinical facts needed.
 */
export function buildSummaryPrompt(input: SummaryInput): string {
  const lines: string[] = [];
  lines.push(`Today's date: ${input.today}`);
  lines.push("");
  lines.push("PET");
  lines.push(`Species: ${input.pet.species}`);
  if (input.pet.breed) lines.push(`Breed: ${input.pet.breed}`);
  lines.push(`Sex: ${input.pet.sex}`);
  lines.push(`Age: ${input.pet.ageText}`);
  if (input.pet.weightKg) lines.push(`Latest recorded weight: ${input.pet.weightKg} kg`);

  lines.push("");
  lines.push(`CONSULTATIONS (${input.consultations.length})`);
  for (const c of input.consultations) {
    lines.push(`- Date: ${c.date} | Clinic: ${c.clinic}`);
    lines.push(`  Reason: ${c.presentingComplaint}`);
    if (c.observations) lines.push(`  Observations: ${c.observations}`);
    if (c.assessment) lines.push(`  Assessment: ${c.assessment}`);
    if (c.treatment) lines.push(`  Treatment: ${c.treatment}`);
    if (c.medicationNotes) lines.push(`  Medication notes: ${c.medicationNotes}`);
    if (c.followUpNotes) lines.push(`  Follow-up: ${c.followUpNotes}`);
    const vitals = [c.weightKg && `weight ${c.weightKg} kg`, c.temperatureC && `temperature ${c.temperatureC} °C`].filter(Boolean);
    if (vitals.length) lines.push(`  Vitals: ${vitals.join(", ")}`);
  }

  lines.push("");
  lines.push(`VACCINATIONS (${input.vaccinations.length})`);
  for (const v of input.vaccinations) {
    lines.push(
      `- ${v.vaccineName} | Given: ${v.administeredOn} | Next due: ${v.nextDueOn ?? "not recorded"} | Clinic: ${v.clinic}${v.notes ? ` | Notes: ${v.notes}` : ""}`,
    );
  }
  return lines.join("\n");
}
