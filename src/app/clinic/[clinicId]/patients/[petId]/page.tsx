import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilePlus2, Share2, Syringe } from "lucide-react";
import { getVetPetHealth } from "@/server/dal/health-records";
import { Alert, ButtonLink, Card, DetailList } from "@/components/ui";
import { HealthHistory } from "@/components/health-history";
import { PetIdentity } from "@/components/pet-identity";
import { AiSummaryPanel } from "./ai-summary-panel";

export const metadata: Metadata = { title: "Health record" };

export default async function VetPetRecordPage({ params }: PageProps<"/clinic/[clinicId]/patients/[petId]">) {
  const { clinicId, petId } = await params;
  const record = await getVetPetHealth(clinicId, petId);
  if (!record) notFound();
  const { pet, visibility } = record;
  const base = `/clinic/${clinicId}/patients/${pet.id}`;

  return (
    <>
      <PetIdentity
        pet={pet}
        eyebrow="Patient record"
        actions={
          <>
            <ButtonLink href={`${base}/consultations/new`}>
              <FilePlus2 aria-hidden="true" />
              Add consultation
            </ButtonLink>
            <ButtonLink href={`${base}/vaccinations/new`} variant="outline">
              <Syringe aria-hidden="true" />
              Record vaccination
            </ButtonLink>
          </>
        }
      />

      {/* The essentials in one place, before any history */}
      <Card className="mb-6">
        <DetailList
          columns={4}
          items={[
            { label: "Owner", value: pet.owner.name },
            {
              label: "Owner phone",
              value: pet.owner.phoneNumber ? (
                <a href={`tel:${pet.owner.phoneNumber}`} className="text-brand-700 hover:underline">
                  {pet.owner.phoneNumber}
                </a>
              ) : null,
            },
            { label: "Weight (from profile)", value: pet.weightKg ? `${pet.weightKg} kg` : null },
            { label: "Microchip", value: pet.microchipNumber },
            { label: "Colour / markings", value: pet.colour },
          ]}
        />
      </Card>

      <div className="mb-6">
        {visibility.otherClinics === "NONE" ? (
          <Alert>Showing records from this clinic only. The owner has not shared records from other clinics.</Alert>
        ) : (
          <Alert tone="warning">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Share2 aria-hidden="true" className="size-3.5" />
              Shared by the owner:
            </span>{" "}
            {visibility.otherClinics === "FULL" ? "the full health history" : "vaccination records"} from other clinics.
            Records marked &ldquo;Shared record&rdquo; were written elsewhere. Viewing is logged.
          </Alert>
        )}
      </div>

      <AiSummaryPanel clinicId={clinicId} petId={pet.id} />

      <HealthHistory
        consultations={record.consultations}
        vaccinations={record.vaccinations}
        homeClinicId={clinicId}
        editHref={(id) => {
          const c = record.consultations.find((x) => x.id === id);
          return c && c.clinicId === clinicId ? `${base}/consultations/new?edit=${id}` : null;
        }}
      />
    </>
  );
}
