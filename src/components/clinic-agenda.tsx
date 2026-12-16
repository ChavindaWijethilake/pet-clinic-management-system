import Link from "next/link";
import { StatusBadge, cx } from "@/components/ui";
import { PetAvatar } from "@/components/pet-identity";
import { formatTime, label } from "@/lib/format";

export interface AgendaItem {
  id: string;
  startsAt: Date;
  endsAt?: Date;
  status: string;
  reason: string;
  pet: { name: string; species: string };
  owner: { name: string };
  vet: { id: string; name: string } | null;
}

/**
 * A clinic's appointments for one day, in time order: time, patient, owner,
 * reason, assigned vet and status on one row. Columns line up from 768 px;
 * on phones each appointment is a short stacked card.
 */
export function ClinicAgenda({
  items,
  hrefFor,
  compact = false,
  highlightVetId,
}: {
  items: AgendaItem[];
  hrefFor: (id: string) => string;
  /** Hides the reason column (used on the dashboard). */
  compact?: boolean;
  /** Marks rows assigned to this vet ("You"). */
  highlightVetId?: string;
}) {
  const cols = compact
    ? "md:grid-cols-[4.5rem_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_7.5rem]"
    : "md:grid-cols-[4.5rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_7.5rem]";
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div
        aria-hidden="true"
        className={cx("hidden gap-4 bg-subtle px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted md:grid", cols)}
      >
        <span>Time</span>
        <span>Patient</span>
        <span>Owner</span>
        {!compact && <span>Reason</span>}
        <span>Vet</span>
        <span>Status</span>
      </div>
      <ul className="divide-y divide-line">
        {items.map((a) => (
          <li key={a.id}>
            <Link
              href={hrefFor(a.id)}
              className={cx("grid grid-cols-[3.75rem_1fr] gap-x-3 gap-y-1 px-4 py-3 text-sm hover:bg-subtle md:items-center md:gap-4", cols)}
            >
              <span className="row-span-3 font-semibold tabular-nums text-ink md:row-span-1">
                {formatTime(a.startsAt)}
                {a.endsAt && <span className="block text-xs font-normal text-muted">{formatTime(a.endsAt)}</span>}
              </span>
              <span className="flex min-w-0 items-center gap-2.5">
                <PetAvatar species={a.pet.species} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate font-medium text-brand-700">{a.pet.name}</span>
                  <span className="block text-xs text-muted">{label(a.pet.species)}</span>
                </span>
              </span>
              <span className="truncate text-muted md:text-ink">
                <span className="md:sr-only">Owner: </span>
                {a.owner.name}
              </span>
              {!compact && (
                <span className="col-start-2 truncate text-muted md:col-start-auto md:text-ink" title={a.reason}>
                  <span className="sr-only">Reason: </span>
                  {a.reason}
                </span>
              )}
              <span className="col-start-2 truncate md:col-start-auto">
                <span className="text-muted md:sr-only">Vet: </span>
                {a.vet ? (
                  <>
                    {a.vet.name}
                    {highlightVetId && a.vet.id === highlightVetId && <span className="ml-1 text-xs text-brand-700">(you)</span>}
                  </>
                ) : (
                  <span className="text-muted">Unassigned</span>
                )}
              </span>
              <span className="col-start-2 md:col-start-auto">
                <StatusBadge status={a.status} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
