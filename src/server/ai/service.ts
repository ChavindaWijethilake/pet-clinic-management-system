import "server-only";
import { getActor } from "@/server/auth";
import { audit } from "@/server/audit";
import { getVetPetHealth } from "@/server/dal/health-records";
import { getAiProvider, type ChatMessage } from "@/server/ai/provider";
import { HEALTH_SUMMARY_PROMPT, PET_CARE_ASSISTANT_PROMPT, buildSummaryPrompt } from "@/server/ai/prompts";
import { ageFrom, label } from "@/lib/format";

export type AiResult = { ok: true; text: string } | { ok: false; message: string };

const MESSAGES: Record<string, string> = {
  UNAVAILABLE: "The AI assistant is not available at the moment.",
  REFUSED: "The assistant could not answer this question. Please ask a veterinarian.",
  RATE_LIMITED: "The assistant is busy. Please try again in a minute.",
  ERROR: "The assistant could not respond. Please try again later.",
  LIMIT: "You have reached the limit of AI requests for this hour. Please try again later.",
};

// Simple in-memory limit per user. Adequate for a single server instance.
const WINDOW_MS = 60 * 60 * 1000;
const LIMIT_PER_WINDOW = 20;
const usage = new Map<string, number[]>();

export function takeRateLimit(userId: string, now = Date.now()): boolean {
  const recent = (usage.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT_PER_WINDOW) {
    usage.set(userId, recent);
    return false;
  }
  recent.push(now);
  usage.set(userId, recent);
  return true;
}

export function isAiConfigured(): boolean {
  return getAiProvider() !== null;
}

/** General pet-care question from an owner. History is the visible conversation (last few turns only). */
export async function askPetCareAssistant(history: ChatMessage[]): Promise<AiResult> {
  const actor = await getActor();
  const provider = getAiProvider();
  if (!provider) return { ok: false, message: MESSAGES.UNAVAILABLE };
  if (!takeRateLimit(actor.userId)) return { ok: false, message: MESSAGES.LIMIT };

  const trimmed = history.slice(-8).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  const result = await provider.generate({ system: PET_CARE_ASSISTANT_PROMPT, messages: trimmed });
  return result.ok ? { ok: true, text: result.text } : { ok: false, message: MESSAGES[result.reason] };
}

/**
 * Draft summary of a pet's records for a vet. Records are loaded through the
 * same permission checks as the record page, so a vet can never summarise
 * records they could not open. Nothing is saved.
 */
export async function summarisePetHistory(clinicId: string, petId: string): Promise<AiResult> {
  const actor = await getActor();
  const provider = getAiProvider();
  if (!provider) return { ok: false, message: MESSAGES.UNAVAILABLE };

  const record = await getVetPetHealth(clinicId, petId);
  if (!record) return { ok: false, message: "Pet not found." };
  if (!takeRateLimit(actor.userId)) return { ok: false, message: MESSAGES.LIMIT };

  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const prompt = buildSummaryPrompt({
    today: iso(new Date()),
    pet: {
      species: label(record.pet.species),
      breed: record.pet.breed,
      sex: label(record.pet.sex),
      ageText: ageFrom(record.pet.dateOfBirth),
      weightKg: record.pet.weightKg,
    },
    consultations: record.consultations.map((c) => ({
      date: iso(c.consultationDate),
      clinic: c.clinic.name,
      presentingComplaint: c.presentingComplaint,
      observations: c.observations,
      assessment: c.assessment,
      treatment: c.treatment,
      medicationNotes: c.medicationNotes,
      followUpNotes: c.followUpNotes,
      weightKg: c.weightKg,
      temperatureC: c.temperatureC,
    })),
    vaccinations: record.vaccinations.map((v) => ({
      vaccineName: v.vaccineName,
      administeredOn: iso(v.administeredOn),
      nextDueOn: v.nextDueOn ? iso(v.nextDueOn) : null,
      clinic: v.clinic.name,
      notes: v.notes,
    })),
  });

  const result = await provider.generate({ system: HEALTH_SUMMARY_PROMPT, messages: [{ role: "user", content: prompt }] });
  await audit({
    actorId: actor.userId,
    clinicId,
    action: "AI_SUMMARY_REQUESTED",
    entityType: "Pet",
    entityId: petId,
    outcome: result.ok ? "SUCCESS" : "FAILED",
  });
  return result.ok ? { ok: true, text: result.text } : { ok: false, message: MESSAGES[result.reason] };
}
