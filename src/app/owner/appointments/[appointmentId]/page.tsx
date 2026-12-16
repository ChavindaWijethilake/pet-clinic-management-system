import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, History, Info } from "lucide-react";
import { OWNER_CHANGE_CUTOFF_HOURS, getMyAppointment, ownerMayChange } from "@/server/dal/appointments";
import { Alert, Card, CardHeader, DetailList, PageHeader, StatusBadge } from "@/components/ui";
import { StatusTimeline } from "@/components/status-timeline";
import { formatDateTime, label } from "@/lib/format";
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
      <PageHeader
        eyebrow="Appointment"
        title={`${appt.pet.name} at ${appt.clinic.name}`}
        description={formatDateTime(appt.startsAt)}
        actions={<StatusBadge status={appt.status} />}
      />
      {booked && (
        <div className="mb-6">
          <Alert tone="success">Your request has been sent. You will be notified when the clinic confirms it.</Alert>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Details" icon={CalendarClock} />
            <DetailList
              items={[
                {
                  label: "Pet",
                  value: (
                    <Link href={`/owner/pets/${appt.pet.id}`} className="font-medium text-brand-700 hover:underline">
                      {appt.pet.name}
                    </Link>
                  ),
                },
                {
                  label: "Clinic",
                  value: (
                    <>
                      <Link href={`/clinics/${appt.clinic.slug}`} className="font-medium text-brand-700 hover:underline">
                        {appt.clinic.name}
                      </Link>
                      {appt.clinic.phoneNumber && (
                        <a href={`tel:${appt.clinic.phoneNumber}`} className="block text-muted hover:underline">
                          {appt.clinic.phoneNumber}
                        </a>
                      )}
                    </>
                  ),
                },
                { label: "Veterinarian", value: appt.vet?.name ?? "To be assigned by the clinic" },
                { label: "Status", value: label(appt.status) },
                { label: "Reason", value: appt.reason },
                ...(appt.cancellationReason ? [{ label: "Cancellation reason", value: appt.cancellationReason }] : []),
              ]}
            />
          </Card>

          {active && (
            <Card>
              <CardHeader
                title="Change this appointment"
                icon={Info}
                description={`Online changes are possible up to ${OWNER_CHANGE_CUTOFF_HOURS} hours before the start time. A new time goes back to the clinic for confirmation.`}
              />
              {changeable ? (
                <ManageAppointment appointmentId={appt.id} clinicId={appt.clinic.id} />
              ) : (
                <p className="text-sm text-muted">
                  It is now too late to change this appointment online. Please call the clinic
                  {appt.clinic.phoneNumber ? ` on ${appt.clinic.phoneNumber}` : ""}.
                </p>
              )}
            </Card>
          )}
        </div>

        <Card>
          <CardHeader title="History" icon={History} />
          <StatusTimeline history={appt.statusHistory} />
        </Card>
      </div>
    </>
  );
}
