"use client";

import { useState, useTransition } from "react";
import { summariseAction } from "./ai-actions";
import { Alert, Button, Card } from "@/components/ui";

export function AiSummaryButton({ clinicId, petId }: { clinicId: string; petId: string }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-medium text-ink">AI-assisted summary</p>
          <p className="text-sm text-muted">A draft overview of the records shown below. Always check it against the originals.</p>
        </div>
        <Button
          variant="secondary"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const r = await summariseAction(clinicId, petId);
              setResult(r.ok ? { ok: true, text: r.text } : { ok: false, text: r.message });
            })
          }
        >
          {pending ? "Summarising…" : result?.ok ? "Regenerate" : "Generate summary"}
        </Button>
      </div>
      {result && (
        <div className="mt-4 space-y-3">
          {result.ok ? (
            <>
              <Alert tone="warning">
                Draft, AI-generated. Verify against the original records below before relying on it. Not saved to the
                record.
              </Alert>
              <div className="whitespace-pre-wrap rounded-lg bg-canvas p-4 text-sm text-ink">{result.text}</div>
            </>
          ) : (
            <Alert tone="danger">{result.text}</Alert>
          )}
        </div>
      )}
    </Card>
  );
}
