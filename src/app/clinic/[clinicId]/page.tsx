import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Clock } from "lucide-react";
import { getActor } from "@/server/auth";
import { clinicDayCounts, listClinicAppointments } from "@/server/dal/appointments";
import { getClinicForStaff } from "@/server/dal/clinics";
import { hasClinicRole } from "@/server/permissions";
import { ButtonLink, Card, CardHeader, EmptyState, PageHeader, StatRow, TextLink } from "@/components/ui";
import { ClinicAgenda } from "@/components/clinic-agenda";
import { PetAvatar } from "@/components/pet-identity";
import { localToInstant, todayInSriLanka } from "@/lib/scheduling";
import { longDate } from "@/lib/ui-dates";

export const metadata: Metadata = { title: "Clinic dashboard" };

export default async function ClinicDashboard({ params }: PageProps<"/clinic/[clinicId]">) {
  const { clinicId } = await params;
  const actor = await getActor();
  const isVet = hasClinicRole(actor, clinicId, "VET");
  const today = todayInSriLanka();
  const from = localToInstant(today, 0);
  const to = localToInstant(today, 24 * 60);

  const [clinic, counts, todays, pending] = await Promise.all([
    getClinicForStaff(clinicId),
    clinicDayCounts(clinicId, from, to),
    listClinicAppointments(clinicId, { from, to }),
    listClinicAppointments(clinicId, { status: "PENDING", from: new Date() }),
  ]);

  const mine = isVet ? (todays ?? []).filter((a) => a.vet?.id === actor.userId) : [];
  const base = `/clinic/${clinicId}`;

  return (
    <>
      <PageHeader
        eyebrow={clinic?.name}
        title="Today"
        description={longDate(today)}
        actions={
          <ButtonLink href={`${base}/appointments`} variant="outline">
            <CalendarDays aria-hidden="true" />
            Day view
          </ButtonLink>
        }
      />

      <StatRow
        items={[
          { label: "Appointments today", value: todays?.length ?? 0 },
          {
            label: "Awaiting confirmation",
            value: pending?.length ?? 0,
            hint: "Upcoming requests",
            tone: (pending?.length ?? 0) > 0 ? "attention" : "default",
          },
          { label: "Completed today", value: counts?.COMPLETED ?? 0 },
          isVet
            ? { label: "Assigned to me today", value: mine.length }
            : { label: "Cancelled today", value: counts?.CANCELLED ?? 0 },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <section aria-labelledby="schedule-heading" className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="schedule-heading" className="flex items-center gap-2 text-[0.9375rem] font-semibold">
              <CalendarDays aria-hidden="true" className="size-4 text-brand-600" />
              Today&apos;s schedule
            </h2>
            <TextLink href={`${base}/appointments`} className="text-sm">
              Open day view
            </TextLink>
          </div>
          {!todays || todays.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No appointments today" />
          ) : (
            <ClinicAgenda
              items={todays}
              compact
              highlightVetId={isVet ? actor.userId : undefined}
              hrefFor={(id) => `${base}/appointments/${id}`}
            />
          )}
        </section>

        <Card>
          <CardHeader
            title="Requests awaiting confirmation"
            icon={Clock}
            description="Owners are notified when you confirm or cancel."
          />
          {!pending || pending.length === 0 ? (
            <EmptyState compact icon={Clock} title="No pending requests" />
          ) : (
            <ul className="divide-y divide-line">
              {pending.slice(0, 8).map((a) => (
                <li key={a.id}>
                  <Link
                    href={`${base}/appointments/${a.id}`}
                    className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-subtle"
                  >
                    <PetAvatar species={a.pet.species} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-brand-700">
                        {a.pet.name} <span className="font-normal text-muted">({a.owner.name})</span>
                      </span>
                      <span className="block text-xs text-muted">
                        {new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", dateStyle: "medium", timeStyle: "short" }).format(a.startsAt)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {pending && pending.length > 8 && (
            <p className="mt-3 text-xs text-muted">Showing the first 8 of {pending.length} requests.</p>
          )}
        </Card>
      </div>
    </>
  );
}
