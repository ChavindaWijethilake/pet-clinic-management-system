import type { Metadata } from "next";
import Link from "next/link";
import { listPublicCities, searchPublicClinics } from "@/server/dal/clinics";
import { Map, MapPin, Search, SearchX } from "lucide-react";
import { Button, ButtonLink, EmptyState, Input, PageHeader, Select } from "@/components/ui";
import { openStatus } from "@/lib/scheduling";

export const metadata: Metadata = { title: "Find a clinic" };

export default async function ClinicsPage({ searchParams }: PageProps<"/clinics">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : undefined;
  const city = typeof sp.city === "string" ? sp.city : undefined;
  const [clinics, cities] = await Promise.all([searchPublicClinics({ q, city }), listPublicCities()]);

  return (
    <>
      <PageHeader
        title="Find a veterinary clinic"
        description="Participating clinics in Kandy, Katugastota and Peradeniya."
        actions={
          <ButtonLink href="/clinics/map" variant="outline">
            <Map aria-hidden="true" />
            View on map
          </ButtonLink>
        }
      />
      <form className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface p-4" role="search">
        <div className="min-w-64 flex-1">
          <label htmlFor="q" className="mb-1 block text-sm font-medium">
            Search
          </label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input id="q" name="q" defaultValue={q} placeholder="Clinic name, area or service (e.g. vaccination)" className="pl-9" />
          </div>
        </div>
        <div>
          <label htmlFor="city" className="mb-1 block text-sm font-medium">
            Area
          </label>
          <Select id="city" name="city" defaultValue={city ?? ""}>
            <option value="">All areas</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit">Search</Button>
      </form>
      <p className="mb-4 text-sm text-muted" role="status">
        {clinics.length === 1 ? "1 clinic" : `${clinics.length} clinics`}
        {q || city ? " match your search" : ""}
      </p>

      {clinics.length === 0 ? (
        <EmptyState icon={SearchX} title="No clinics match your search" description="Try a different name, area or service." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {clinics.map((c, i) => {
            const status = openStatus(c.openingHours);
            return (
              <li key={c.id} className="result-in" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}>
                <Link
                  href={`/clinics/${c.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition duration-200 hover:border-brand-200 hover:shadow-[0_14px_30px_-18px_rgba(14,67,64,0.45)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-xl font-semibold text-ink group-hover:text-brand-700">{c.name}</h2>
                    <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0 text-brand-600 transition-transform duration-300 group-hover:-translate-y-1" />
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {c.addressLine}, {c.city}
                  </p>
                  <p className={`mt-3 flex items-center gap-2 text-sm font-medium ${status.open ? "text-success-ink" : "text-muted"}`}>
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${status.open ? "live-dot bg-success" : "bg-muted/50"}`}
                    />
                    {status.text}
                  </p>
                  {c.description && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink">{c.description}</p>}
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                    {c.services.slice(0, 5).map((s) => (
                      <span key={s.id} className="rounded-full bg-subtle px-2.5 py-1 text-xs text-ink ring-1 ring-line">
                        {s.name}
                      </span>
                    ))}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
