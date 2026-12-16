"use server";

import { z } from "zod";
import { askPetCareAssistant, type AiResult } from "@/server/ai/service";

const historySchema = z
  .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
  .min(1)
  .max(20)
  .refine((h) => h[h.length - 1].role === "user", "The last message must be a question.");

export async function askAction(history: unknown): Promise<AiResult> {
  const parsed = historySchema.safeParse(history);
  if (!parsed.success) return { ok: false, message: "Please enter a question (up to 2000 characters)." };
  return askPetCareAssistant(parsed.data);
}
