import type { Metadata } from "next";
import Link from "next/link";
import { listMyPets } from "@/server/dal/pets";
import { Badge, ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { ageFrom, label } from "@/lib/format";

export const metadata: Metadata = { title: "My pets" };

export default async function PetsPage() {
  const pets = await listMyPets(true);

  return (
    <>
      <PageHeader
        title="My pets"
        description="Profiles for each of your pets."
        actions={<ButtonLink href="/owner/pets/new">Add pet</ButtonLink>}
      />
      {pets.length === 0 ? (
        <EmptyState
          title="No pets yet"
          description="Add your pet's details to start booking appointments."
          action={<ButtonLink href="/owner/pets/new">Add your first pet</ButtonLink>}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pets.map((p) => (
            <li key={p.id}>
              <Link
                href={`/owner/pets/${p.id}`}
                className="block rounded-xl border border-line bg-white p-5 shadow-sm hover:border-brand-200"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-lg font-semibold text-ink">{p.name}</p>
                  {!p.isActive && <Badge>Archived</Badge>}
                </div>
                <p className="text-sm text-muted">
                  {label(p.species)}
                  {p.breed ? ` · ${p.breed}` : ""}
                </p>
                <p className="mt-2 text-sm text-muted">
                  {label(p.sex)} · {ageFrom(p.dateOfBirth)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
