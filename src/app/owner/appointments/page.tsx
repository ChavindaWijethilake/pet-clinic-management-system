import type { Metadata } from "next";
import Link from "next/link";
import { listMyAppointments } from "@/server/dal/appointments";
import { Badge, ButtonLink, EmptyState, PageHeader, Table, Td, Th } from "@/components/ui";
import { STATUS_TONE, formatDateTime, label } from "@/lib/format";

export const metadata: Metadata = { title: "Appointments" };

export default async function AppointmentsPage() {
  const appointments = await listMyAppointments();
  const now = new Date();
  const upcoming = appointments
    .filter((a) => a.startsAt >= now && (a.status === "PENDING" || a.status === "CONFIRMED"))
    .reverse();
  const past = appointments.filter((a) => !upcoming.includes(a));

  return (
    <>
      <PageHeader
        title="Appointments"
        actions={<ButtonLink href="/owner/appointments/new">Book appointment</ButtonLink>}
      />
      <h2 className="mb-3 text-lg font-semibold">Upcoming</h2>
      {upcoming.length === 0 ? (
        <EmptyState title="No upcoming appointments" />
      ) : (
        <AppointmentTable rows={upcoming} />
      )}
      <h2 className="mb-3 mt-8 text-lg font-semibold">Past and cancelled</h2>
      {past.length === 0 ? <EmptyState title="No past appointments" /> : <AppointmentTable rows={past} />}
    </>
  );
}

function AppointmentTable({ rows }: { rows: Awaited<ReturnType<typeof listMyAppointments>> }) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Date and time</Th>
          <Th>Pet</Th>
          <Th>Clinic</Th>
          <Th>Status</Th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {rows.map((a) => (
          <tr key={a.id}>
            <Td>
              <Link href={`/owner/appointments/${a.id}`} className="font-medium text-brand-700 hover:underline">
                {formatDateTime(a.startsAt)}
              </Link>
            </Td>
            <Td>{a.pet.name}</Td>
            <Td>{a.clinic.name}</Td>
            <Td>
              <Badge tone={STATUS_TONE[a.status]}>{label(a.status)}</Badge>
            </Td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
