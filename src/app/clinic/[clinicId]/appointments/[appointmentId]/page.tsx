import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClipboardList, FilePlus2, History, ListChecks, Stethoscope } from "lucide-react";
import { getActor } from "@/server/auth";
import { getClinicAppointment } from "@/server/dal/appointments";
import { listClinicVets } from "@/server/dal/clinics";
import { canTransition, hasClinicRole } from "@/server/permissions";
import { ButtonLink, Card, CardHeader, DetailList, PageHeader, StatusBadge } from "@/components/ui";
import { PetAvatar, petSummary } from "@/components/pet-identity";
import { StatusTimeline } from "@/components/status-timeline";
import { formatDateTime } from "@/lib/format";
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
  const base = `/clinic/${clinicId}`;

  return (
    <>
      <PageHeader
        eyebrow="Appointment"
        title={`${appt.pet.name} · ${formatDateTime(appt.startsAt)}`}
        actions={
          isVet ? (
            <>
              <ButtonLink href={`${base}/patients/${appt.pet.id}`} variant="outline">
                <Stethoscope aria-hidden="true" />
                Health record
              </ButtonLink>
              {!appt.consultation && appt.status !== "CANCELLED" && appt.status !== "NO_SHOW" && (
                <ButtonLink href={`${base}/patients/${appt.pet.id}/consultations/new?appointment=${appt.id}`}>
                  <FilePlus2 aria-hidden="true" />
                  Add consultation
                </ButtonLink>
              )}
            </>
          ) : null
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <PetAvatar species={appt.pet.species} />
                <div>
                  <p className="font-semibold text-ink">{appt.pet.name}</p>
                  <p className="text-sm text-muted">{petSummary(appt.pet)}</p>
                </div>
              </div>
              <StatusBadge status={appt.status} />
            </div>
            <DetailList
              items={[
                { label: "Reason for visit", value: appt.reason },
                { label: "Owner", value: appt.owner.name },
                {
                  label: "Owner contact",
                  value: [appt.owner.phoneNumber, appt.owner.email].filter(Boolean).join(" · "),
                },
                { label: "Veterinarian", value: appt.vet?.name ?? "Unassigned" },
                ...(appt.cancellationReason ? [{ label: "Cancellation reason", value: appt.cancellationReason }] : []),
                ...(appt.consultation ? [{ label: "Consultation", value: "Recorded" }] : []),
              ]}
            />
          </Card>

          {active && (
            <Card>
              <CardHeader
                title="Next step"
                icon={ListChecks}
                description={
                  appt.status === "PENDING"
                    ? "Assign a vet if you know who will see the patient, then confirm the request."
                    : "Record the outcome once the appointment has started."
                }
              />
              <div className="space-y-6">
                <AssignVetForm clinicId={clinicId} appointmentId={appt.id} vets={vets} currentVetId={appt.vet?.id ?? null} />
                <div className="border-t border-line pt-5">
                  <StatusControls clinicId={clinicId} appointmentId={appt.id} allowed={[...allowed]} petName={appt.pet.name} />
                  {appt.status === "CONFIRMED" && !started && (
                    <p className="mt-3 text-xs text-muted">
                      Completed and no-show can be recorded once the appointment time has started.
                    </p>
                  )}
                </div>
              </div>
            </Card>
          )}

          {!active && (
            <Card>
              <CardHeader title="No further actions" icon={ClipboardList} />
              <p className="text-sm text-muted">This appointment is closed. Its history is kept below.</p>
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
