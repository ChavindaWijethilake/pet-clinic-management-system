import type { Metadata } from "next";
import Link from "next/link";
import { Bell, CalendarDays, CalendarPlus, CircleCheck, PawPrint, Plus, Search, Syringe, TriangleAlert } from "lucide-react";
import { getActor } from "@/server/auth";
import { listMyPets } from "@/server/dal/pets";
import { listMyAppointments } from "@/server/dal/appointments";
import { upcomingVaccinationsForOwner } from "@/server/dal/health-records";
import { countUnread } from "@/server/notify";
import { Badge, ButtonLink, Card, CardHeader, EmptyState, PageHeader, StatRow, StatusBadge, TextLink } from "@/components/ui";
import { PetAvatar, petSummary } from "@/components/pet-identity";
import { AppointmentDate } from "@/components/appointment-date";
import { formatDateOnly, formatTime } from "@/lib/format";

export const metadata: Metadata = { title: "Home" };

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
  const overdue = dueVaccinations.filter((v) => v.overdue).length;
  const attentionCount = dueVaccinations.length + (unread > 0 ? 1 : 0);

  return (
    <>
      <PageHeader
        title={`Welcome, ${actor.user.name.split(" ")[0]}`}
        description="What's coming up for your pets, and anything that needs you."
        actions={
          <>
            <ButtonLink href="/owner/appointments/new">
              <CalendarPlus aria-hidden="true" />
              Book appointment
            </ButtonLink>
            <ButtonLink href="/owner/pets/new" variant="outline">
              <Plus aria-hidden="true" />
              Add pet
            </ButtonLink>
          </>
        }
      />

      <StatRow
        items={[
          { label: "Pets", value: pets.length },
          { label: "Upcoming visits", value: upcoming.length },
          {
            label: "Vaccinations due (30 days)",
            value: dueVaccinations.length,
            tone: dueVaccinations.length > 0 ? "attention" : "default",
            hint: overdue > 0 ? `${overdue} overdue` : undefined,
          },
          { label: "Unread notifications", value: unread, tone: unread > 0 ? "attention" : "default" },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="Upcoming appointments"
            icon={CalendarDays}
            action={upcoming.length > 0 ? <TextLink href="/owner/appointments">All appointments</TextLink> : undefined}
          />
          {upcoming.length === 0 ? (
            <EmptyState
              compact
              icon={CalendarDays}
              title="No upcoming appointments"
              action={<ButtonLink href="/owner/appointments/new" size="sm">Book an appointment</ButtonLink>}
            />
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.slice(0, 5).map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/owner/appointments/${a.id}`}
                    className="-mx-2 flex items-center gap-4 rounded-lg px-2 py-3 hover:bg-subtle"
                  >
                    <AppointmentDate date={a.startsAt} />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-medium text-ink">
                        {a.pet.name} <span className="font-normal text-muted">at</span> {a.clinic.name}
                      </p>
                      <p className="text-muted">{formatTime(a.startsAt)}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Needs attention"
            icon={TriangleAlert}
            description={attentionCount === 0 ? undefined : "Reminders for the next 30 days."}
          />
          {attentionCount === 0 ? (
            <EmptyState compact icon={CircleCheck} title="Nothing needs your attention" />
          ) : (
            <ul className="space-y-2">
              {unread > 0 && (
                <li>
                  <Link
                    href="/owner/notifications"
                    className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 text-sm hover:bg-subtle"
                  >
                    <Bell aria-hidden="true" className="size-4 shrink-0 text-brand-600" />
                    <span className="flex-1 font-medium text-ink">
                      {unread} unread notification{unread === 1 ? "" : "s"}
                    </span>
                  </Link>
                </li>
              )}
              {dueVaccinations.map((v) => (
                <li key={v.id}>
                  <Link
                    href={`/owner/pets/${v.pet.id}`}
                    className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 text-sm hover:bg-subtle"
                  >
                    <Syringe aria-hidden="true" className="size-4 shrink-0 text-brand-600" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-ink">
                        {v.pet.name}: {v.vaccineName}
                      </span>
                      <span className="block text-xs text-muted">Last given at {v.clinic.name}</span>
                    </span>
                    <Badge tone={v.overdue ? "danger" : "warning"}>
                      {v.overdue ? "Overdue" : "Due"} {formatDateOnly(v.nextDueOn)}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="My pets"
          icon={PawPrint}
          action={pets.length > 0 ? <TextLink href="/owner/pets">Manage pets</TextLink> : undefined}
        />
        {pets.length === 0 ? (
          <EmptyState
            compact
            icon={PawPrint}
            title="You have not added any pets yet"
            description="Add a pet to book appointments and keep its health records."
            action={<ButtonLink href="/owner/pets/new" size="sm">Add your first pet</ButtonLink>}
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pets.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/owner/pets/${p.id}`}
                  className="flex items-center gap-3 rounded-lg border border-line p-3 transition-colors hover:border-brand-200 hover:bg-brand-50"
                >
                  <PetAvatar species={p.species} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">{p.name}</span>
                    <span className="block truncate text-sm text-muted">{petSummary(p)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <nav aria-label="Quick links" className="mt-6 flex flex-wrap gap-2">
        <ButtonLink href="/clinics" variant="outline" size="sm">
          <Search aria-hidden="true" />
          Find a clinic
        </ButtonLink>
        <ButtonLink href="/owner/sharing" variant="outline" size="sm">
          Share records with a clinic
        </ButtonLink>
        <ButtonLink href="/owner/assistant" variant="outline" size="sm">
          Ask the pet care assistant
        </ButtonLink>
      </nav>
    </>
  );
}
