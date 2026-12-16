import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActor } from "@/server/auth";
import { getClinicAppointment } from "@/server/dal/appointments";
import { listClinicVets } from "@/server/dal/clinics";
import { canTransition, hasClinicRole } from "@/server/permissions";
import { Badge, ButtonLink, Card, CardTitle, PageHeader } from "@/components/ui";
import { STATUS_TONE, formatDateTime, label } from "@/lib/format";
import { AssignVetForm, StatusControls } from "./controls";

export const metadata: Metadata = { title: "Appointment" };

export default async function ClinicAppointmentPage({ params }: PageProps<"/clinic/[clinicId]/appointments/[appointmentId]">) {
  const { clinicId, appointmentId } = await params;
  const appt = await getClinicAppointment(clinicId, appointmentId);
  if (!appt) notFound();

  const actor = await getActor();
  const isVet = hasClinicRole(actor, clinicId, "VET");
  const vets = await listClinicVets(clinicId);
  const started = appt.startsAt <= new Date();
  const allowed = (["CONFIRMED", "COMPLETED", "NO_SHOW", "CANCELLED"] as const).filter(
    (s) => canTransition(appt.status, s) && ((s !== "COMPLETED" && s !== "NO_SHOW") || started),
  );
  const active = appt.status === "PENDING" || appt.status === "CONFIRMED";

  return (
    <>
      <PageHeader
        title={`${appt.pet.name} · ${formatDateTime(appt.startsAt)}`}
        actions={
          isVet ? (
            <>
              <ButtonLink href={`/clinic/${clinicId}/patients/${appt.pet.id}`} variant="outline">
                Health record
              </ButtonLink>
              {!appt.consultation && appt.status !== "CANCELLED" && appt.status !== "NO_SHOW" && (
                <ButtonLink href={`/clinic/${clinicId}/patients/${appt.pet.id}/consultations/new?appointment=${appt.id}`}>
                  Add consultation
                </ButtonLink>
              )}
            </>
          ) : null
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4">
            <Badge tone={STATUS_TONE[appt.status]}>{label(appt.status)}</Badge>
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <Item label="Pet" value={`${appt.pet.name} (${label(appt.pet.species)}${appt.pet.breed ? `, ${appt.pet.breed}` : ""})`} />
            <Item label="Owner" value={appt.owner.name} />
            <Item label="Owner contact" value={[appt.owner.phoneNumber, appt.owner.email].filter(Boolean).join(" · ")} />
            <Item label="Reason" value={appt.reason} />
            {appt.cancellationReason && <Item label="Cancellation reason" value={appt.cancellationReason} />}
            {appt.consultation && <Item label="Consultation" value="Recorded" />}
          </dl>

          {active && (
            <div className="mt-6 space-y-6 border-t border-line pt-4">
              <AssignVetForm clinicId={clinicId} appointmentId={appt.id} vets={vets} currentVetId={appt.vet?.id ?? null} />
              <StatusControls clinicId={clinicId} appointmentId={appt.id} allowed={[...allowed]} />
              {appt.status === "CONFIRMED" && !started && (
                <p className="text-xs text-muted">Completed and no-show can be recorded once the appointment time has started.</p>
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
                <p className="text-muted">
                  {formatDateTime(h.createdAt)} · {h.changedBy.name}
                </p>
                {h.reason && <p className="text-muted">{h.reason}</p>}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  );
}

function Item({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="whitespace-pre-line">{value || "—"}</dd>
    </div>
  );
}
