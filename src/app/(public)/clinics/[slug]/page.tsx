import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicClinicBySlug } from "@/server/dal/clinics";
import { getSession } from "@/server/auth";
import { Badge, ButtonLink, Card, CardTitle, PageHeader } from "@/components/ui";
import { RouteFinder } from "@/components/map/route-finder";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export async function generateMetadata({ params }: PageProps<"/clinics/[slug]">): Promise<Metadata> {
  const clinic = await getPublicClinicBySlug((await params).slug);
  return { title: clinic?.name ?? "Clinic" };
}

export default async function ClinicPage({ params }: PageProps<"/clinics/[slug]">) {
  const { slug } = await params;
  const clinic = await getPublicClinicBySlug(slug);
  if (!clinic) notFound();
  const session = await getSession();
  const bookHref = `/owner/appointments/new?clinic=${clinic.id}`;

  return (
    <>
      <PageHeader
        title={clinic.name}
        description={`${clinic.addressLine}, ${clinic.city}`}
        actions={<ButtonLink href={session ? bookHref : `/login?next=${encodeURIComponent(bookHref)}`}>Book an appointment</ButtonLink>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {clinic.description && (
            <Card>
              <CardTitle>About</CardTitle>
              <p className="whitespace-pre-line text-sm text-ink">{clinic.description}</p>
            </Card>
          )}
          <Card>
            <CardTitle>Services</CardTitle>
            {clinic.services.length === 0 ? (
              <p className="text-sm text-muted">No services listed yet.</p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {clinic.services.map((s) => (
                  <li key={s.id} className="text-sm">
                    <Badge tone="brand">{s.name}</Badge>
                    {s.description && <p className="mt-1 text-muted">{s.description}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          {clinic.latitude != null && clinic.longitude != null && (
            <Card>
              <CardTitle>Directions</CardTitle>
              <RouteFinder
                clinics={[{ id: clinic.id, name: clinic.name, slug: clinic.slug, addressLine: clinic.addressLine, latitude: clinic.latitude, longitude: clinic.longitude }]}
                initialClinicId={clinic.id}
              />
            </Card>
          )}
        </div>
        <div className="space-y-6">
          <Card>
            <CardTitle>Contact</CardTitle>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-muted">Address</dt>
                <dd>
                  {clinic.addressLine}, {clinic.city}
                </dd>
              </div>
              {clinic.phoneNumber && (
                <div>
                  <dt className="text-muted">Phone</dt>
                  <dd>
                    <a href={`tel:${clinic.phoneNumber}`} className="text-brand-700 hover:underline">
                      {clinic.phoneNumber}
                    </a>
                  </dd>
                </div>
              )}
              {clinic.email && (
                <div>
                  <dt className="text-muted">Email</dt>
                  <dd>{clinic.email}</dd>
                </div>
              )}
            </dl>
          </Card>
          <Card>
            <CardTitle>Opening hours</CardTitle>
            <ul className="space-y-1 text-sm">
              {DAYS.map((day, i) => {
                const h = clinic.openingHours.find((x) => x.dayOfWeek === i);
                return (
                  <li key={day} className="flex justify-between">
                    <span>{day}</span>
                    <span className={h ? "text-ink" : "text-muted"}>{h ? `${h.opensAt} – ${h.closesAt}` : "Closed"}</span>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
