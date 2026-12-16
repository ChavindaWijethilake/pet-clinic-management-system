import type { Metadata } from "next";
import { CalendarDays, CalendarPlus, History } from "lucide-react";
import { listMyAppointments } from "@/server/dal/appointments";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { AppointmentList } from "@/components/appointment-list";

export const metadata: Metadata = { title: "Appointments" };

export default async function AppointmentsPage() {
  const appointments = await listMyAppointments();
  const now = new Date();
  const upcoming = appointments
    .filter((a) => a.startsAt >= now && (a.status === "PENDING" || a.status === "CONFIRMED"))
    .reverse();
  const past = appointments.filter((a) => !upcoming.includes(a));
  const href = (id: string) => `/owner/appointments/${id}`;

  return (
    <>
      <PageHeader
        title="Appointments"
        description="Requests stay pending until the clinic confirms them."
        actions={
          <ButtonLink href="/owner/appointments/new">
            <CalendarPlus aria-hidden="true" />
            Book appointment
          </ButtonLink>
        }
      />
      <section aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading" className="mb-3 flex items-center gap-2 text-[0.9375rem] font-semibold">
          <CalendarDays aria-hidden="true" className="size-4 text-brand-600" />
          Upcoming
        </h2>
        {upcoming.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No upcoming appointments"
            action={<ButtonLink href="/owner/appointments/new" size="sm">Book an appointment</ButtonLink>}
          />
        ) : (
          <AppointmentList rows={upcoming} hrefFor={href} />
        )}
      </section>
      <section aria-labelledby="past-heading" className="mt-8">
        <h2 id="past-heading" className="mb-3 flex items-center gap-2 text-[0.9375rem] font-semibold">
          <History aria-hidden="true" className="size-4 text-brand-600" />
          Past and cancelled
        </h2>
        {past.length === 0 ? <EmptyState icon={History} title="No past appointments" /> : <AppointmentList rows={past} hrefFor={href} />}
      </section>
    </>
  );
}
