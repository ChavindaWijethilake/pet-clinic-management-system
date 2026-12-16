import Link from "next/link";
import { PublicFooter, PublicHeader } from "@/components/public-header";
import { ValleyMap } from "@/components/home/valley-map";
import { InView } from "@/components/home/in-view";
import { PetLineup } from "@/components/home/pet-lineup";
import { SchedulePreview } from "@/components/home/schedule-preview";
import { CatIllustration } from "@/components/home/pets";
import { getSession } from "@/server/auth";
import { searchPublicClinics } from "@/server/dal/clinics";

const journey = [
  { title: "Add your pet", text: "A name, the species and a few details. Add every pet you have." },
  { title: "Book a time", text: "Choose a clinic and a free slot from its opening hours. The clinic confirms it." },
  { title: "The vet records the visit", text: "Consultations and vaccinations join your pet's history, with a reminder before a vaccine is due." },
  { title: "Share when you change clinic", text: "Let another clinic see the history, or only the vaccinations. Withdraw it whenever you like." },
];

const forClinics = [
  "A daily schedule of requests to confirm, with a vet assigned to each visit",
  "Clinical records that only your own vets can write",
  "Separate access for vets, assistants and clinic administrators",
  "An activity log of who opened which record, and when",
];

export default async function HomePage() {
  const [session, clinics] = await Promise.all([getSession(), searchPublicClinics({})]);
  const startHref = session ? "/dashboard" : "/register";

  return (
    <>
      <PublicHeader signedIn={Boolean(session)} />
      <main className="flex-1">
        {/* Hero: the valley, a real route, a shared record */}
        <section className="relative overflow-hidden bg-brand-800 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-brand-600/40 blur-3xl"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-[1.05fr_1fr] md:py-20">
            <div>
              <h1 className="font-display text-[2.6rem] font-bold leading-[1.02] tracking-tight sm:text-6xl">
                Your pet&apos;s health record, wherever the next clinic is.
              </h1>
              <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-brand-100">
                Book appointments at participating clinics in Kandy, Katugastota and Peradeniya. Vets record every
                visit, and you decide which clinics can see the history.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={startHref}
                  className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-800 shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
                >
                  {session ? "Go to your dashboard" : "Create a free account"}
                </Link>
                <Link
                  href="/clinics/map"
                  className="rounded-xl px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/35 transition hover:bg-white/10"
                >
                  Find a route to a clinic
                </Link>
              </div>
              {!session && (
                <p className="mt-5 text-sm text-brand-100">
                  Already registered?{" "}
                  <Link href="/login" className="font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                    Log in
                  </Link>
                </p>
              )}
            </div>
            <ValleyMap clinics={clinics} />
          </div>
        </section>

        <PetLineup />

        {/* The owner's journey is a real sequence, so it is numbered */}
        <section className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="max-w-xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            From first visit to second opinion
          </h2>
          <p className="mt-3 max-w-xl text-muted">
            One account holds every pet&apos;s profile, appointments and health history.
          </p>
          <InView className="relative mt-12">
            <div aria-hidden="true" className="absolute left-0 right-0 top-5 hidden h-0.5 bg-brand-100 lg:block">
              <div className="journey-line h-full bg-brand-600" />
            </div>
            <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {journey.map((step, i) => (
                <li key={step.title} className="journey-step">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-display text-lg font-semibold text-white ring-8 ring-canvas">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </InView>
        </section>

        {/* Participating clinics, from the live directory */}
        <section className="border-y border-line bg-white">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Participating clinics</h2>
                <p className="mt-3 text-muted">See services and opening hours, then book once you have an account.</p>
              </div>
              <Link href="/clinics" className="text-sm font-semibold text-brand-700 underline decoration-brand-200 underline-offset-4 hover:decoration-brand-600">
                Search all clinics
              </Link>
            </div>
            {clinics.length === 0 ? (
              <p className="mt-10 text-muted">No clinics are taking bookings yet.</p>
            ) : (
              <ul className="mt-10 divide-y divide-line border-y border-line">
                {clinics.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/clinics/${c.slug}`}
                      className="group grid gap-3 py-6 transition-colors hover:bg-brand-50/60 sm:grid-cols-[1fr_auto] sm:items-center sm:px-4"
                    >
                      <div className="flex items-start gap-4">
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 text-brand-600 transition-transform duration-300 group-hover:-translate-y-1">
                          <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                        </svg>
                        <div>
                          <p className="font-display text-xl font-semibold text-ink group-hover:text-brand-700">{c.name}</p>
                          <p className="mt-0.5 text-sm text-muted">{c.city}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 sm:max-w-sm sm:justify-end">
                        {c.services.slice(0, 3).map((s) => (
                          <span key={s.id} className="rounded-full bg-canvas px-2.5 py-1 text-xs text-ink ring-1 ring-line">
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* For clinics */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">For clinic teams</h2>
            <p className="mt-3 max-w-md text-muted">
              Each clinic works in its own space. Clinics join through the platform administrator, who sets up the
              first clinic administrator account.
            </p>
            <ul className="mt-8 space-y-4">
              {forClinics.map((item) => (
                <li key={item} className="flex gap-3 text-ink">
                  <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-leaf">
                    <path fill="currentColor" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.7-9.3-4.2 4.2a1 1 0 0 1-1.4 0l-1.8-1.8a1 1 0 1 1 1.4-1.4l1.1 1.1 3.5-3.5a1 1 0 1 1 1.4 1.4Z" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <SchedulePreview />
        </section>

        {!session && (
          <InView className="px-4 pb-20 pt-16">
            <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[2rem] bg-brand-600 px-8 py-10 text-white sm:flex-row sm:items-center">
              <div aria-hidden="true" className="pointer-events-none absolute -top-[5.5rem] right-10 h-[5.5rem] w-36 overflow-hidden sm:right-24">
                <CatIllustration className="peek-cat pet-art h-auto w-36" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold sm:text-3xl">Start your pet&apos;s record today</h2>
                <p className="mt-2 text-brand-100">Free for pet owners. It takes about a minute.</p>
              </div>
              <Link
                href="/register"
                className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-800 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                Create a free account
              </Link>
            </div>
          </InView>
        )}
      </main>
      <PublicFooter />
    </>
  );
}
