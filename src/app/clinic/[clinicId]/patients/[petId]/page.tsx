import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVetPetHealth } from "@/server/dal/health-records";
import { Alert, ButtonLink, Card, PageHeader } from "@/components/ui";
import { HealthHistory } from "@/components/health-history";
import { ageFrom, label } from "@/lib/format";
import { AiSummaryPanel } from "./ai-summary-panel";

export const metadata: Metadata = { title: "Health record" };

export default async function VetPetRecordPage({ params }: PageProps<"/clinic/[clinicId]/patients/[petId]">) {
  const { clinicId, petId } = await params;
  const record = await getVetPetHealth(clinicId, petId);
  if (!record) notFound();
  const { pet, visibility } = record;

  return (
    <>
      <PageHeader
        title={pet.name}
        description={`${label(pet.species)}${pet.breed ? ` · ${pet.breed}` : ""} · ${label(pet.sex)} · ${ageFrom(pet.dateOfBirth)}`}
        actions={
          <>
            <ButtonLink href={`/clinic/${clinicId}/patients/${pet.id}/consultations/new`}>Add consultation</ButtonLink>
            <ButtonLink href={`/clinic/${clinicId}/patients/${pet.id}/vaccinations/new`} variant="outline">
              Record vaccination
            </ButtonLink>
          </>
        }
      />

      <div className="mb-6 space-y-3">
        {visibility.otherClinics === "NONE" ? (
          <Alert>Showing records from this clinic only. The owner has not shared records from other clinics.</Alert>
        ) : (
          <Alert tone="warning">
            The owner has shared {visibility.otherClinics === "FULL" ? "the full health history" : "vaccination records"} from
            other clinics. Records marked &ldquo;Shared record&rdquo; were written elsewhere. Viewing is logged.
          </Alert>
        )}
        <Card>
          <dl className="grid gap-3 text-sm sm:grid-cols-4">
            <Item label="Owner" value={pet.owner.name} />
            <Item label="Owner phone" value={pet.owner.phoneNumber} />
            <Item label="Weight" value={pet.weightKg ? `${pet.weightKg} kg` : null} />
            <Item label="Microchip" value={pet.microchipNumber} />
          </dl>
        </Card>
      </div>

      <AiSummaryPanel clinicId={clinicId} petId={pet.id} />

      <HealthHistory
        consultations={record.consultations}
        vaccinations={record.vaccinations}
        homeClinicId={clinicId}
        editHref={(id) => {
          const c = record.consultations.find((x) => x.id === id);
          return c && c.clinicId === clinicId ? `/clinic/${clinicId}/patients/${pet.id}/consultations/new?edit=${id}` : null;
        }}
      />
    </>
  );
}

function Item({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd>{value || "—"}</dd>
    </div>
  );
}
