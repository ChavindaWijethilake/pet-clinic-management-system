import type { ReactNode } from "react";
import { Bird, Cat, Dog, PawPrint, Rabbit, type LucideIcon } from "lucide-react";
import { cx } from "@/components/ui";
import { ageFrom, label } from "@/lib/format";

const SPECIES_ICON: Record<string, LucideIcon> = { DOG: Dog, CAT: Cat, BIRD: Bird, RABBIT: Rabbit };

/**
 * A round species icon used wherever a pet is listed. It is decorative: the
 * pet's name and species are always written next to it.
 */
export function PetAvatar({ species, size = "md" }: { species: string; size?: "sm" | "md" | "lg" }) {
  const Icon = SPECIES_ICON[species] ?? PawPrint;
  const box = { sm: "size-8", md: "size-10", lg: "size-14" }[size];
  const icon = { sm: "size-4", md: "size-5", lg: "size-7" }[size];
  return (
    <span aria-hidden="true" className={cx("grid shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700", box)}>
      <Icon className={icon} strokeWidth={1.75} />
    </span>
  );
}

/** "Dog · Labrador · Male · 3 years": the short identity line for a pet. */
export function petSummary(pet: {
  species: string;
  breed?: string | null;
  sex?: string | null;
  dateOfBirth?: Date | string | null;
}): string {
  return [
    label(pet.species),
    pet.breed || null,
    pet.sex && pet.sex !== "UNKNOWN" ? label(pet.sex) : null,
    ageFrom(pet.dateOfBirth),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * The header shown at the top of a pet's profile (owner) and patient chart
 * (vet): avatar, name, identity line, status badges and the page actions.
 * The pet's name is the page's h1.
 */
export function PetIdentity({
  pet,
  eyebrow,
  badges,
  actions,
}: {
  pet: { name: string; species: string; breed?: string | null; sex?: string | null; dateOfBirth?: Date | string | null };
  eyebrow?: ReactNode;
  badges?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <PetAvatar species={pet.species} size="lg" />
        <div className="min-w-0">
          {eyebrow && <p className="mb-0.5 text-xs font-medium uppercase tracking-wide text-muted">{eyebrow}</p>}
          <h1 className="break-words font-display text-2xl font-semibold tracking-tight text-ink">{pet.name}</h1>
          <p className="text-sm text-muted">{petSummary(pet)}</p>
          {badges && <div className="mt-2 flex flex-wrap gap-1.5">{badges}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
