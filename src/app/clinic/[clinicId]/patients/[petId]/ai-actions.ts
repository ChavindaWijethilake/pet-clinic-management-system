"use server";

import { z } from "zod";
import { summarisePetHistory, type AiResult } from "@/server/ai/service";

/** The client sends only identifiers; the server loads the records itself. */
export async function summariseAction(clinicId: string, petId: string): Promise<AiResult> {
  if (!z.uuid().safeParse(clinicId).success || !z.uuid().safeParse(petId).success) {
    return { ok: false, message: "Invalid request." };
  }
  return summarisePetHistory(clinicId, petId);
}
