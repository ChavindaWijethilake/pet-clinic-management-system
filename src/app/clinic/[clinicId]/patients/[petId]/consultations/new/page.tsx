import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActor } from "@/server/auth";
import { getConsultationForEdit } from "@/server/dal/health-records";
import { listClinicPatients } from "@/server/dal/health-records";
import { canWriteClinicalRecord } from "@/server/permissions";
import { Card, PageHeader } from "@/components/ui";
import { ConsultationForm } from "./consultation-form";

export const metadata: Metadata = { title: "Consultation" };

export default async function NewConsultationPage({
  params,
  searchParams,
}: PageProps<"/clinic/[clinicId]/patients/[petId]/consultations/new">) {
  const { clinicId, petId } = await params;
  const { appointment, edit } = await searchParams;
  const actor = await getActor();
  if (!canWriteClinicalRecord(actor, clinicId)) notFound();

  const patients = await listClinicPatients(clinicId);
  const pet = patients?.find((p) => p.id === petId);
  if (!pet) notFound();

  const existing = typeof edit === "string" ? await getConsultationForEdit(clinicId, edit) : null;
  if (typeof edit === "string" && (!existing || existing.petId !== petId)) notFound();

  const s = (n: number | null | undefined) => (n == null ? "" : String(n));

  return (
    <>
      <PageHeader
        eyebrow="Patient record"
        title={existing ? `Edit consultation: ${pet.name}` : `New consultation: ${pet.name}`}
        description={`Owner: ${pet.owner.name}`}
      />
      <Card className="max-w-3xl p-6">
        <ConsultationForm
          clinicId={clinicId}
          petId={petId}
          appointmentId={typeof appointment === "string" ? appointment : undefined}
          consultationId={existing?.id}
          defaults={
            existing
              ? {
                  presentingComplaint: existing.presentingComplaint,
                  observations: existing.observations ?? "",
                  assessment: existing.assessment ?? "",
                  treatment: existing.treatment ?? "",
                  medicationNotes: existing.medicationNotes ?? "",
                  followUpNotes: existing.followUpNotes ?? "",
                  weightKg: s(existing.weightKg),
                  temperatureC: s(existing.temperatureC),
                }
              : undefined
          }
        />
      </Card>
    </>
  );
}
