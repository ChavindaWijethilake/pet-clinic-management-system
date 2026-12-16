import { isAiConfigured } from "@/server/ai/service";
import { AiSummaryButton } from "./ai-summary-button";

/** Server wrapper: shows the summary tool only when an AI provider is configured. */
export function AiSummaryPanel({ clinicId, petId }: { clinicId: string; petId: string }) {
  if (!isAiConfigured()) return null;
  return (
    <div className="mb-6">
      <AiSummaryButton clinicId={clinicId} petId={petId} />
    </div>
  );
}
