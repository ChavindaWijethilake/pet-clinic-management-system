import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActor } from "@/server/auth";
import { listClinicPatients } from "@/server/dal/health-records";
import { canWriteClinicalRecord } from "@/server/permissions";
import { Card, PageHeader } from "@/components/ui";
import { VaccinationForm } from "./vaccination-form";

export const metadata: Metadata = { title: "Record vaccination" };

export default async function NewVaccinationPage({ params }: PageProps<"/clinic/[clinicId]/patients/[petId]/vaccinations/new">) {
  const { clinicId, petId } = await params;
  const actor = await getActor();
  if (!canWriteClinicalRecord(actor, clinicId)) notFound();
  const pet = (await listClinicPatients(clinicId))?.find((p) => p.id === petId);
  if (!pet) notFound();

  return (
    <>
      <PageHeader eyebrow="Patient record" title={`Record vaccination: ${pet.name}`} description="The owner will be reminded before the next due date." />
      <Card className="max-w-3xl p-6">
        <VaccinationForm clinicId={clinicId} petId={petId} />
      </Card>
    </>
  );
}
