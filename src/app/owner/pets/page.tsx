import type { Metadata } from "next";
import Link from "next/link";
import { Archive, PawPrint, Plus } from "lucide-react";
import { listMyPets } from "@/server/dal/pets";
import { Badge, ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { PetAvatar, petSummary } from "@/components/pet-identity";

export const metadata: Metadata = { title: "My pets" };

export default async function PetsPage() {
  const pets = await listMyPets(true);
  const active = pets.filter((p) => p.isActive);
  const archived = pets.filter((p) => !p.isActive);

  return (
    <>
      <PageHeader
        title="My pets"
        description="Each pet has its own profile and health history."
        actions={
          <ButtonLink href="/owner/pets/new">
            <Plus aria-hidden="true" />
            Add pet
          </ButtonLink>
        }
      />
      {pets.length === 0 ? (
        <EmptyState
          icon={PawPrint}
          title="No pets yet"
          description="Add your pet's details to start booking appointments."
          action={<ButtonLink href="/owner/pets/new">Add your first pet</ButtonLink>}
        />
      ) : (
        <>
          <PetGrid pets={active} />
          {archived.length > 0 && (
            <>
              <h2 className="mb-3 mt-8 text-[0.9375rem] font-semibold text-ink">Archived</h2>
              <PetGrid pets={archived} />
            </>
          )}
        </>
      )}
    </>
  );
}

function PetGrid({ pets }: { pets: Awaited<ReturnType<typeof listMyPets>> }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {pets.map((p) => (
        <li key={p.id}>
          <Link
            href={`/owner/pets/${p.id}`}
            className="flex h-full items-start gap-4 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-brand-200 hover:bg-brand-50/50"
          >
            <PetAvatar species={p.species} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-base font-semibold text-ink">{p.name}</p>
                {!p.isActive && <Badge icon={Archive}>Archived</Badge>}
              </div>
              <p className="text-sm text-muted">{petSummary(p)}</p>
              <p className="mt-3 text-sm font-medium text-brand-700">View profile and history</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
