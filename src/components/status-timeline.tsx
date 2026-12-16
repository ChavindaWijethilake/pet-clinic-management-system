import { StatusBadge } from "@/components/ui";
import { formatDateTime } from "@/lib/format";

/** An appointment's status changes, oldest first. */
export function StatusTimeline({
  history,
}: {
  history: { toStatus: string; createdAt: Date; reason: string | null; changedBy?: { name: string } }[];
}) {
  return (
    <ol className="space-y-4 border-l border-line pl-5 text-sm">
      {history.map((h, i) => (
        <li key={i} className="relative">
          <span aria-hidden="true" className="absolute -left-[1.6875rem] top-1 size-3 rounded-full border-2 border-surface bg-brand-600" />
          <StatusBadge status={h.toStatus} />
          <p className="mt-1 text-muted">
            {formatDateTime(h.createdAt)}
            {h.changedBy && ` · ${h.changedBy.name}`}
          </p>
          {h.reason && <p className="mt-0.5 text-ink">{h.reason}</p>}
        </li>
      ))}
    </ol>
  );
}
