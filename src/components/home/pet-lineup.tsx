import type { ComponentType } from "react";
import { InView } from "@/components/home/in-view";
import { CatIllustration, DogIllustration, ParakeetIllustration, RabbitIllustration } from "@/components/home/pets";

interface LineupPet {
  name: string;
  kind: string;
  note: string;
  tone: "warning" | "brand" | "leaf";
  Art: ComponentType<{ className?: string }>;
}

const pets: LineupPet[] = [
  { name: "Max", kind: "Labrador, 5 years", note: "Rabies booster due 4 Jan", tone: "warning", Art: DogIllustration },
  { name: "Milo", kind: "Grey tabby, 6 years", note: "Shared with Katugastota", tone: "brand", Art: CatIllustration },
  { name: "Pixie", kind: "Rabbit, 2 years", note: "Check-up booked for Tuesday", tone: "brand", Art: RabbitIllustration },
  { name: "Kiki", kind: "Parakeet, 3 years", note: "Vaccinations up to date", tone: "leaf", Art: ParakeetIllustration },
];

const dot = { warning: "bg-warning", brand: "bg-brand-600", leaf: "bg-leaf" } as const;

/** One owner's pets, each with the kind of reminder the platform keeps for them. */
export function PetLineup() {
  return (
    <section className="overflow-hidden bg-brand-50/70">
      <div className="mx-auto max-w-6xl px-4 pt-16 sm:pt-20">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Dogs, cats, rabbits and birds</h2>
          <p className="mt-3 text-muted">
            Add every pet to one account. Each has its own profile, visits, vaccinations and reminders.
          </p>
        </div>

        <InView className="relative mt-10">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {pets.map(({ name, kind, note, tone, Art }, i) => (
              <li key={name} className="lineup-pet group flex flex-col items-center" style={{ ["--i" as string]: i }}>
                <div className="lineup-art w-full max-w-[13rem]">
                  <Art className="pet-art h-auto w-full" />
                </div>
                <div className="lineup-tag -mt-1 w-full max-w-[13rem] rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-line">
                  <p className="font-display text-lg font-semibold leading-tight text-ink">{name}</p>
                  <p className="text-xs text-muted">{kind}</p>
                  <p className="mt-2 flex items-center gap-2 text-xs font-medium text-ink">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${dot[tone]}`} aria-hidden="true" />
                    {note}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </InView>
      </div>
      <div aria-hidden="true" className="h-16 sm:h-20" />
    </section>
  );
}
