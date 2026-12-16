import type { Metadata } from "next";
import Link from "next/link";
import { getActor } from "@/server/auth";
import { clinicDayCounts, listClinicAppointments } from "@/server/dal/appointments";
import { getClinicForStaff } from "@/server/dal/clinics";
import { hasClinicRole } from "@/server/permissions";
import { Badge, ButtonLink, Card, CardTitle, EmptyState, PageHeader, StatCard } from "@/components/ui";
import { STATUS_TONE, formatTime, label } from "@/lib/format";
import { localToInstant, todayInSriLanka } from "@/lib/scheduling";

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

  return (
    <>
      <PageHeader
        title={clinic?.name ?? "Clinic"}
        description={`Today, ${new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", dateStyle: "full" }).format(new Date())}`}
        actions={<ButtonLink href={`/clinic/${clinicId}/appointments`}>All appointments</ButtonLink>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Appointments today" value={todays?.length ?? 0} />
        <StatCard label="Awaiting confirmation" value={pending?.length ?? 0} hint="Upcoming requests" />
        <StatCard label="Completed today" value={counts?.COMPLETED ?? 0} />
        <StatCard label={isVet ? "Assigned to me today" : "Cancelled today"} value={isVet ? mine.length : (counts?.CANCELLED ?? 0)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Today&apos;s schedule</CardTitle>
          {!todays || todays.length === 0 ? (
            <EmptyState title="No appointments today" />
          ) : (
            <ul className="divide-y divide-line">
              {todays.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div>
                    <Link href={`/clinic/${clinicId}/appointments/${a.id}`} className="font-medium text-brand-700 hover:underline">
                      {formatTime(a.startsAt)} · {a.pet.name}
                    </Link>
                    <p className="text-muted">
                      {label(a.pet.species)} · {a.owner.name}
                      {a.vet ? ` · ${a.vet.name}` : ""}
                    </p>
                  </div>
                  <Badge tone={STATUS_TONE[a.status]}>{label(a.status)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardTitle>Requests awaiting confirmation</CardTitle>
          {!pending || pending.length === 0 ? (
            <EmptyState title="No pending requests" />
          ) : (
            <ul className="divide-y divide-line">
              {pending.slice(0, 8).map((a) => (
                <li key={a.id} className="py-3 text-sm">
                  <Link href={`/clinic/${clinicId}/appointments/${a.id}`} className="font-medium text-brand-700 hover:underline">
                    {a.pet.name} ({a.owner.name})
                  </Link>
                  <p className="text-muted">
                    {new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", dateStyle: "medium", timeStyle: "short" }).format(a.startsAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
