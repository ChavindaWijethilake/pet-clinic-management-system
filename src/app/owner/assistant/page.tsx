import type { Metadata } from "next";
import { isAiConfigured } from "@/server/ai/service";
import { Alert, EmptyState, PageHeader } from "@/components/ui";
import { AssistantChat } from "./chat";

export const metadata: Metadata = { title: "Pet care assistant" };

export default function AssistantPage() {
  return (
    <>
      <PageHeader title="Pet care assistant" description="General pet-care information, available any time." />
      <div className="mb-4">
        <Alert tone="warning">
          Answers are AI-generated general information, not veterinary advice, and may be wrong. They cannot diagnose
          or treat your pet. In an emergency (difficulty breathing, collapse, seizures, poisoning or heavy bleeding)
          contact a veterinarian immediately.
        </Alert>
      </div>
      {isAiConfigured() ? (
        <AssistantChat />
      ) : (
        <EmptyState
          title="The assistant is not available"
          description="The AI assistant has not been set up on this server. All other features work as normal."
        />
      )}
    </>
  );
}
