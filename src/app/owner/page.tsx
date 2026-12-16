import type { Metadata } from "next";
import Link from "next/link";
import { getActor } from "@/server/auth";
import { listMyPets } from "@/server/dal/pets";
import { listMyAppointments } from "@/server/dal/appointments";
import { upcomingVaccinationsForOwner } from "@/server/dal/health-records";
import { countUnread } from "@/server/notify";
import { Badge, ButtonLink, Card, CardTitle, EmptyState, PageHeader, StatCard } from "@/components/ui";
import { STATUS_TONE, formatDateOnly, formatDateTime, label } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

export default async function OwnerDashboard() {
  const actor = await getActor();
  const [pets, appointments, dueVaccinations, unread] = await Promise.all([
    listMyPets(),
    listMyAppointments(),
    upcomingVaccinationsForOwner(30),
    countUnread(actor.userId),
  ]);
  const now = new Date();
  const upcoming = appointments
    .filter((a) => a.startsAt > now && (a.status === "PENDING" || a.status === "CONFIRMED"))
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());

  return (
    <>
      <PageHeader
        title={`Welcome, ${actor.user.name.split(" ")[0]}`}
        description="Your pets, appointments and reminders at a glance."
        actions={
          <>
            <ButtonLink href="/owner/appointments/new">Book appointment</ButtonLink>
            <ButtonLink href="/owner/pets/new" variant="outline">
              Add pet
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pets" value={pets.length} />
        <StatCard label="Upcoming appointments" value={upcoming.length} />
        <StatCard label="Vaccinations due (30 days)" value={dueVaccinations.length} />
        <StatCard label="Unread notifications" value={unread} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Upcoming appointments</CardTitle>
          {upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming appointments"
              action={<ButtonLink href="/owner/appointments/new">Book an appointment</ButtonLink>}
            />
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <Link href={`/owner/appointments/${a.id}`} className="font-medium text-brand-700 hover:underline">
                      {a.pet.name} · {a.clinic.name}
                    </Link>
                    <p className="text-sm text-muted">{formatDateTime(a.startsAt)}</p>
                  </div>
                  <Badge tone={STATUS_TONE[a.status]}>{label(a.status)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardTitle>Vaccination reminders</CardTitle>
          {dueVaccinations.length === 0 ? (
            <EmptyState title="Nothing due in the next 30 days" />
          ) : (
            <ul className="divide-y divide-line">
              {dueVaccinations.map((v) => (
                <li key={v.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <Link href={`/owner/pets/${v.pet.id}`} className="font-medium text-brand-700 hover:underline">
                      {v.pet.name}: {v.vaccineName}
                    </Link>
                    <p className="text-sm text-muted">Last given at {v.clinic.name}</p>
                  </div>
                  <Badge tone={v.overdue ? "danger" : "warning"}>
                    {v.overdue ? "Overdue" : "Due"} {formatDateOnly(v.nextDueOn)}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <CardTitle>My pets</CardTitle>
        {pets.length === 0 ? (
          <EmptyState
            title="You have not added any pets yet"
            description="Add a pet to book appointments and keep its health records."
            action={<ButtonLink href="/owner/pets/new">Add your first pet</ButtonLink>}
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pets.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/owner/pets/${p.id}`}
                  className="block rounded-lg border border-line p-4 hover:border-brand-200 hover:bg-brand-50"
                >
                  <p className="font-medium text-ink">{p.name}</p>
                  <p className="text-sm text-muted">
                    {label(p.species)}
                    {p.breed ? ` · ${p.breed}` : ""}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
