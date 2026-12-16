import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarPlus, Clock, Info, ListChecks, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { getPublicClinicBySlug } from "@/server/dal/clinics";
import { getSession } from "@/server/auth";
import { Badge, ButtonLink, Card, CardHeader, PageHeader, cx } from "@/components/ui";
import { RouteFinder } from "@/components/map/route-finder";
import { localDayOfWeek, openStatus, todayInSriLanka } from "@/lib/scheduling";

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
  const status = openStatus(clinic.openingHours);
  const todayIndex = localDayOfWeek(todayInSriLanka());

  return (
    <>
      <PageHeader
        eyebrow="Participating clinic"
        title={clinic.name}
        description={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden="true" className="size-4" />
              {clinic.addressLine}, {clinic.city}
            </span>
            <span className={cx("inline-flex items-center gap-1.5 font-medium", status.open ? "text-success-ink" : "text-muted")}>
              <span aria-hidden="true" className={cx("size-2 rounded-full", status.open ? "live-dot bg-success" : "bg-muted/50")} />
              {status.text}
            </span>
          </span>
        }
        actions={
          <ButtonLink href={session ? bookHref : `/login?next=${encodeURIComponent(bookHref)}`}>
            <CalendarPlus aria-hidden="true" />
            Book an appointment
          </ButtonLink>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {clinic.description && (
            <Card>
              <CardHeader title="About" icon={Info} />
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink">{clinic.description}</p>
            </Card>
          )}
          <Card>
            <CardHeader title="Services" icon={ListChecks} />
            {clinic.services.length === 0 ? (
              <p className="text-sm text-muted">No services listed yet.</p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {clinic.services.map((s) => (
                  <li key={s.id} className="rounded-lg border border-line p-3 text-sm">
                    <Badge tone="brand">{s.name}</Badge>
                    {s.description && <p className="mt-1.5 text-muted">{s.description}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          {clinic.latitude != null && clinic.longitude != null && (
            <Card>
              <CardHeader title="Directions" icon={Navigation} description="Shortest road distance from a point you choose." />
              <RouteFinder
                clinics={[{ id: clinic.id, name: clinic.name, slug: clinic.slug, addressLine: clinic.addressLine, latitude: clinic.latitude, longitude: clinic.longitude }]}
                initialClinicId={clinic.id}
              />
            </Card>
          )}
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Contact" icon={Phone} />
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
                <span>
                  <span className="sr-only">Address: </span>
                  {clinic.addressLine}, {clinic.city}
                </span>
              </li>
              {clinic.phoneNumber && (
                <li className="flex gap-3">
                  <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
                  <a href={`tel:${clinic.phoneNumber}`} className="text-brand-700 hover:underline">
                    <span className="sr-only">Phone: </span>
                    {clinic.phoneNumber}
                  </a>
                </li>
              )}
              {clinic.email && (
                <li className="flex gap-3">
                  <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
                  <a href={`mailto:${clinic.email}`} className="break-all text-brand-700 hover:underline">
                    <span className="sr-only">Email: </span>
                    {clinic.email}
                  </a>
                </li>
              )}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Opening hours" icon={Clock} />
            <ul className="space-y-0.5 text-sm">
              {DAYS.map((day, i) => {
                const h = clinic.openingHours.find((x) => x.dayOfWeek === i);
                const isToday = i === todayIndex;
                return (
                  <li
                    key={day}
                    aria-current={isToday ? "date" : undefined}
                    className={cx("flex justify-between rounded-md px-2 py-1", isToday && "bg-brand-50 font-medium")}
                  >
                    <span>
                      {day}
                      {isToday && <span className="ml-1.5 text-xs text-brand-700">Today</span>}
                    </span>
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
