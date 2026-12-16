import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Archive, CalendarPlus, ClipboardList, Pencil, RotateCcw, Share2 } from "lucide-react";
import { getMyPet } from "@/server/dal/pets";
import { getOwnerPetHealth } from "@/server/dal/health-records";
import { listConsentsForMyPet } from "@/server/dal/consents";
import { Alert, Badge, Button, ButtonLink, Card, CardHeader, DetailList, TextLink } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { HealthHistory } from "@/components/health-history";
import { PetIdentity } from "@/components/pet-identity";
import { formatDateOnly, label } from "@/lib/format";
import { setPetActiveAction } from "../actions";

export const metadata: Metadata = { title: "Pet profile" };

export default async function PetDetailPage({ params }: PageProps<"/owner/pets/[petId]">) {
  const { petId } = await params;
  const pet = await getMyPet(petId);
  if (!pet) notFound();

  const [health, consents] = await Promise.all([getOwnerPetHealth(pet.id), listConsentsForMyPet(pet.id)]);
  const activeConsents = (consents ?? []).filter((c) => c.displayStatus === "ACTIVE");

  return (
    <>
      <PetIdentity
        pet={pet}
        eyebrow="My pets"
        badges={!pet.isActive ? <Badge icon={Archive}>Archived</Badge> : undefined}
        actions={
          <>
            {pet.isActive && (
              <ButtonLink href={`/owner/appointments/new?pet=${pet.id}`}>
                <CalendarPlus aria-hidden="true" />
                Book appointment
              </ButtonLink>
            )}
            <ButtonLink href={`/owner/pets/${pet.id}/edit`} variant="outline">
              <Pencil aria-hidden="true" />
              Edit
            </ButtonLink>
          </>
        }
      />

      {!pet.isActive && (
        <div className="mb-6">
          <Alert tone="warning">This pet is archived. Its records are kept, but it cannot be booked.</Alert>
        </div>
      )}

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Profile" icon={ClipboardList} />
          <DetailList
            items={[
              { label: "Sex", value: label(pet.sex) },
              { label: "Date of birth", value: pet.dateOfBirth ? formatDateOnly(pet.dateOfBirth) : null },
              { label: "Colour / markings", value: pet.colour },
              { label: "Weight", value: pet.weightKg ? `${pet.weightKg} kg` : null },
              { label: "Microchip", value: pet.microchipNumber },
              { label: "Notes", value: pet.notes },
            ]}
          />
        </Card>
        <Card>
          <CardHeader
            title="Record sharing"
            icon={Share2}
            action={<TextLink href={`/owner/sharing?pet=${pet.id}`}>Manage</TextLink>}
          />
          {activeConsents.length === 0 ? (
            <p className="text-sm text-muted">
              Not shared. Each clinic that treats {pet.name} sees only the records it wrote itself.
            </p>
          ) : (
            <>
              <p className="mb-3 text-sm text-muted">These clinics can also see records written elsewhere:</p>
              <ul className="space-y-2 text-sm">
                {activeConsents.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-2">
                    <span className="font-medium">{c.clinic.name}</span>
                    <Badge tone="success">{label(c.scope)}</Badge>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      {health && <HealthHistory consultations={health.consultations} vaccinations={health.vaccinations} />}

      <form action={setPetActiveAction.bind(null, pet.id, !pet.isActive)} className="mt-8 border-t border-line pt-6">
        {pet.isActive ? (
          <ConfirmButton
            label={
              <>
                <Archive aria-hidden="true" />
                Archive this pet
              </>
            }
            variant="ghost"
            title={`Archive ${pet.name}?`}
            description={`${pet.name} will no longer appear in booking forms. Health records are kept, and you can restore the profile at any time.`}
            confirmLabel="Archive"
            cancelLabel="Keep active"
            pendingText="Archiving…"
          />
        ) : (
          <Button type="submit" variant="ghost">
            <RotateCcw aria-hidden="true" />
            Restore this pet
          </Button>
        )}
      </form>
    </>
  );
}

