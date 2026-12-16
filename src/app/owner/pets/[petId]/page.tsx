import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMyPet } from "@/server/dal/pets";
import { getOwnerPetHealth } from "@/server/dal/health-records";
import { listConsentsForMyPet } from "@/server/dal/consents";
import { Badge, Button, ButtonLink, Card, CardTitle, PageHeader } from "@/components/ui";
import { HealthHistory } from "@/components/health-history";
import { STATUS_TONE, ageFrom, formatDateOnly, label } from "@/lib/format";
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
      <PageHeader
        title={pet.name}
        description={`${label(pet.species)}${pet.breed ? ` · ${pet.breed}` : ""} · ${ageFrom(pet.dateOfBirth)}`}
        actions={
          <>
            {pet.isActive && (
              <ButtonLink href={`/owner/appointments/new?pet=${pet.id}`}>Book appointment</ButtonLink>
            )}
            <ButtonLink href={`/owner/pets/${pet.id}/edit`} variant="outline">
              Edit
            </ButtonLink>
          </>
        }
      />

      {!pet.isActive && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          This pet is archived. Its records are kept, but it cannot be booked.
        </p>
      )}

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle>Profile</CardTitle>
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <Item label="Sex" value={label(pet.sex)} />
            <Item label="Date of birth" value={formatDateOnly(pet.dateOfBirth)} />
            <Item label="Colour / markings" value={pet.colour} />
            <Item label="Weight" value={pet.weightKg ? `${pet.weightKg} kg` : null} />
            <Item label="Microchip" value={pet.microchipNumber} />
            <Item label="Notes" value={pet.notes} />
          </dl>
        </Card>
        <Card>
          <CardTitle>Record sharing</CardTitle>
          {activeConsents.length === 0 ? (
            <p className="text-sm text-muted">Only clinics that treat {pet.name} can see their own records.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {activeConsents.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-2">
                  <span>{c.clinic.name}</span>
                  <Badge tone={STATUS_TONE[c.displayStatus]}>{label(c.scope)}</Badge>
                </li>
              ))}
            </ul>
          )}
          <Link href={`/owner/sharing?pet=${pet.id}`} className="mt-3 inline-block text-sm text-brand-700 hover:underline">
            Manage sharing
          </Link>
        </Card>
      </div>

      <h2 className="mb-3 text-lg font-semibold text-ink">Health history</h2>
      {health && <HealthHistory consultations={health.consultations} vaccinations={health.vaccinations} />}

      <form action={setPetActiveAction.bind(null, pet.id, !pet.isActive)} className="mt-8">
        <Button type="submit" variant="ghost">
          {pet.isActive ? "Archive this pet" : "Restore this pet"}
        </Button>
      </form>
    </>
  );
}

function Item({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="whitespace-pre-line text-ink">{value || "—"}</dd>
    </div>
  );
}
