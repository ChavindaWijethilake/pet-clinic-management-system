import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { getActor } from "@/server/auth";
import { listClinicAppointments } from "@/server/dal/appointments";
import { hasClinicRole, type AppointmentStatus } from "@/server/permissions";
import { Button, ButtonLink, EmptyState, Input, PageHeader, cx } from "@/components/ui";
import { ClinicAgenda } from "@/components/clinic-agenda";
import { label } from "@/lib/format";
import { localToInstant, todayInSriLanka } from "@/lib/scheduling";
import { longDate, shiftDate } from "@/lib/ui-dates";

export const metadata: Metadata = { title: "Appointments" };

const STATUSES: AppointmentStatus[] = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"];

export default async function ClinicAppointmentsPage({
  params,
  searchParams,
}: PageProps<"/clinic/[clinicId]/appointments">) {
  const { clinicId } = await params;
  const sp = await searchParams;
  const today = todayInSriLanka();
  const date = typeof sp.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : today;
  const status = STATUSES.find((s) => s === sp.status);
  const mine = sp.mine === "1";

  const actor = await getActor();
  const isVet = hasClinicRole(actor, clinicId, "VET");
  const rows = await listClinicAppointments(clinicId, {
    from: localToInstant(date, 0),
    to: localToInstant(date, 24 * 60),
    status,
    vetOnly: isVet && mine,
  });
  if (!rows) notFound();

  const base = `/clinic/${clinicId}/appointments`;
  /** Builds a link to this page, keeping the current filters unless overridden. */
  const href = (next: { date?: string; status?: string | null; mine?: boolean }) => {
    const q = new URLSearchParams();
    q.set("date", next.date ?? date);
    const s = next.status === undefined ? status : next.status;
    if (s) q.set("status", s);
    if (next.mine ?? mine) q.set("mine", "1");
    return `${base}?${q}`;
  };

  return (
    <>
      <PageHeader title="Appointments" description="One day at a time. Choose a day, then filter by status." />

      {/* Day navigation */}
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-line bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <ButtonLink href={href({ date: shiftDate(date, -1) })} variant="outline" size="sm" aria-label="Previous day">
            <ChevronLeft aria-hidden="true" />
          </ButtonLink>
          <p className="min-w-0 text-center sm:min-w-56">
            <span className="block text-sm font-semibold text-ink">{longDate(date)}</span>
            {date === today && <span className="block text-xs font-medium text-brand-700">Today</span>}
          </p>
          <ButtonLink href={href({ date: shiftDate(date, 1) })} variant="outline" size="sm" aria-label="Next day">
            <ChevronRight aria-hidden="true" />
          </ButtonLink>
          {date !== today && (
            <ButtonLink href={href({ date: today })} variant="ghost" size="sm">
              Today
            </ButtonLink>
          )}
        </div>
        {/* Jump to any date (works without JavaScript) */}
        <form className="flex items-end gap-2" role="search" aria-label="Go to date">
          <label htmlFor="date" className="sr-only">
            Date
          </label>
          <Input id="date" name="date" type="date" defaultValue={date} className="h-8 w-auto" />
          {status && <input type="hidden" name="status" value={status} />}
          {mine && <input type="hidden" name="mine" value="1" />}
          <Button type="submit" variant="outline" size="sm">
            <CalendarDays aria-hidden="true" />
            Go
          </Button>
        </form>
      </div>

      {/* Status filter */}
      <nav aria-label="Filter by status" className="mb-4 flex flex-wrap items-center gap-2">
        <FilterChip href={href({ status: null })} active={!status}>
          All
        </FilterChip>
        {STATUSES.map((s) => (
          <FilterChip key={s} href={href({ status: s })} active={status === s}>
            {label(s)}
          </FilterChip>
        ))}
        {isVet && (
          <FilterChip href={href({ mine: !mine })} active={mine} className="sm:ml-auto">
            Only my appointments
          </FilterChip>
        )}
      </nav>

      {rows.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={status || mine ? "No appointments match these filters" : "No appointments on this day"}
          action={
            status || mine ? (
              <ButtonLink href={`${base}?date=${date}`} variant="outline" size="sm">
                Clear filters
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <>
          <p className="mb-2 text-xs text-muted" role="status">
            {rows.length} appointment{rows.length === 1 ? "" : "s"}
          </p>
          <ClinicAgenda
            items={rows}
            hrefFor={(id) => `${base}/${id}`}
            highlightVetId={isVet ? actor.userId : undefined}
          />
        </>
      )}
    </>
  );
}

function FilterChip({
  href,
  active,
  className,
  children,
}: {
  href: string;
  active: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cx(
        "inline-flex h-8 items-center rounded-full px-3 text-sm font-medium transition-colors",
        active ? "bg-brand-600 text-white" : "border border-line-strong/50 bg-surface text-ink hover:bg-subtle",
        className,
      )}
    >
      {children}
    </Link>
  );
}
