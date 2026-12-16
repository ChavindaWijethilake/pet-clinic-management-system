import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActor } from "@/server/auth";
import { listClinicAppointments } from "@/server/dal/appointments";
import { hasClinicRole, type AppointmentStatus } from "@/server/permissions";
import { Badge, Button, EmptyState, Input, PageHeader, Select, Table, Td, Th } from "@/components/ui";
import { STATUS_TONE, formatTime, label } from "@/lib/format";
import { localToInstant, todayInSriLanka } from "@/lib/scheduling";

export const metadata: Metadata = { title: "Appointments" };

const STATUSES: AppointmentStatus[] = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"];

export default async function ClinicAppointmentsPage({
  params,
  searchParams,
}: PageProps<"/clinic/[clinicId]/appointments">) {
  const { clinicId } = await params;
  const sp = await searchParams;
  const date = typeof sp.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : todayInSriLanka();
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

  return (
    <>
      <PageHeader title="Appointments" description="Daily schedule. Choose a date or filter by status." />

      <form className="mb-4 flex flex-wrap items-end gap-3" role="search">
        <div>
          <label htmlFor="date" className="mb-1 block text-sm font-medium">
            Date
          </label>
          <Input id="date" name="date" type="date" defaultValue={date} />
        </div>
        <div>
          <label htmlFor="status" className="mb-1 block text-sm font-medium">
            Status
          </label>
          <Select id="status" name="status" defaultValue={status ?? ""}>
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </Select>
        </div>
        {isVet && (
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input type="checkbox" name="mine" value="1" defaultChecked={mine} /> Only mine
          </label>
        )}
        <Button type="submit" variant="outline">
          Show
        </Button>
      </form>

      {rows.length === 0 ? (
        <EmptyState title="No appointments for this day" />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Time</Th>
              <Th>Pet</Th>
              <Th>Owner</Th>
              <Th>Reason</Th>
              <Th>Vet</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((a) => (
              <tr key={a.id}>
                <Td>
                  <Link href={`/clinic/${clinicId}/appointments/${a.id}`} className="font-medium text-brand-700 hover:underline">
                    {formatTime(a.startsAt)}
                  </Link>
                </Td>
                <Td>
                  {a.pet.name}
                  <span className="block text-xs text-muted">{label(a.pet.species)}</span>
                </Td>
                <Td>{a.owner.name}</Td>
                <Td className="max-w-xs truncate">{a.reason}</Td>
                <Td>{a.vet?.name ?? <span className="text-muted">Unassigned</span>}</Td>
                <Td>
                  <Badge tone={STATUS_TONE[a.status]}>{label(a.status)}</Badge>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
