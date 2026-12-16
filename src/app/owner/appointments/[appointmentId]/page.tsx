import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OWNER_CHANGE_CUTOFF_HOURS, getMyAppointment, ownerMayChange } from "@/server/dal/appointments";
import { Alert, Badge, Card, CardTitle, PageHeader } from "@/components/ui";
import { STATUS_TONE, formatDateTime, label } from "@/lib/format";
import { ManageAppointment } from "./manage-forms";

export const metadata: Metadata = { title: "Appointment" };

export default async function AppointmentDetailPage({
  params,
  searchParams,
}: PageProps<"/owner/appointments/[appointmentId]">) {
  const { appointmentId } = await params;
  const { booked } = await searchParams;
  const appt = await getMyAppointment(appointmentId);
  if (!appt) notFound();

  const active = appt.status === "PENDING" || appt.status === "CONFIRMED";
  const changeable = active && ownerMayChange(appt.startsAt);

  return (
    <>
      <PageHeader title={`${appt.pet.name} at ${appt.clinic.name}`} description={formatDateTime(appt.startsAt)} />
      {booked && (
        <div className="mb-4">
          <Alert tone="success">Your request has been sent. You will be notified when the clinic confirms it.</Alert>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Badge tone={STATUS_TONE[appt.status]}>{label(appt.status)}</Badge>
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Pet</dt>
              <dd>
                <Link href={`/owner/pets/${appt.pet.id}`} className="text-brand-700 hover:underline">
                  {appt.pet.name}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-muted">Clinic</dt>
              <dd>
                <Link href={`/clinics/${appt.clinic.slug}`} className="text-brand-700 hover:underline">
                  {appt.clinic.name}
                </Link>
                {appt.clinic.phoneNumber && <span className="block text-muted">{appt.clinic.phoneNumber}</span>}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Veterinarian</dt>
              <dd>{appt.vet?.name ?? "To be assigned"}</dd>
            </div>
            <div>
              <dt className="text-muted">Reason</dt>
              <dd className="whitespace-pre-line">{appt.reason}</dd>
            </div>
            {appt.cancellationReason && (
              <div className="sm:col-span-2">
                <dt className="text-muted">Cancellation reason</dt>
                <dd>{appt.cancellationReason}</dd>
              </div>
            )}
          </dl>

          {active && (
            <div className="mt-6 border-t border-line pt-4">
              {changeable ? (
                <ManageAppointment appointmentId={appt.id} clinicId={appt.clinic.id} />
              ) : (
                <p className="text-sm text-muted">
                  Changes can be made online up to {OWNER_CHANGE_CUTOFF_HOURS} hours before the appointment. Please
                  call the clinic.
                </p>
              )}
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>History</CardTitle>
          <ol className="space-y-3 text-sm">
            {appt.statusHistory.map((h, i) => (
              <li key={i}>
                <p className="font-medium">{label(h.toStatus)}</p>
                <p className="text-muted">{formatDateTime(h.createdAt)}</p>
                {h.reason && <p className="text-muted">{h.reason}</p>}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  );
}
