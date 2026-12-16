import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import { AppointmentDate } from "@/components/appointment-date";
import { PetAvatar } from "@/components/pet-identity";
import { formatTime } from "@/lib/format";

export interface AppointmentListItem {
  id: string;
  startsAt: Date;
  status: string;
  pet: { name: string; species?: string };
  clinic: { name: string };
}

/**
 * The owner's appointments as stacked rows (date block, pet, clinic, status).
 * Rows reflow on narrow screens instead of scrolling sideways like a table.
 */
export function AppointmentList({ rows, hrefFor }: { rows: AppointmentListItem[]; hrefFor: (id: string) => string }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {rows.map((a) => (
        <li key={a.id}>
          <Link href={hrefFor(a.id)} className="flex items-center gap-4 px-4 py-3 hover:bg-subtle">
            <AppointmentDate date={a.startsAt} />
            {a.pet.species && (
              <span className="hidden sm:block">
                <PetAvatar species={a.pet.species} size="sm" />
              </span>
            )}
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium text-ink">{a.pet.name}</p>
              <p className="truncate text-muted">
                {formatTime(a.startsAt)} · {a.clinic.name}
              </p>
            </div>
            <StatusBadge status={a.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
