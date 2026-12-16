import type { Metadata } from "next";
import { searchPublicClinics } from "@/server/dal/clinics";
import { PageHeader } from "@/components/ui";
import { RouteFinder } from "@/components/map/route-finder";

export const metadata: Metadata = { title: "Clinic map" };

export default async function ClinicMapPage() {
  const clinics = await searchPublicClinics({});
  const located = clinics.flatMap((c) =>
    c.latitude != null && c.longitude != null
      ? [{ id: c.id, name: c.name, slug: c.slug, addressLine: c.addressLine, latitude: c.latitude, longitude: c.longitude }]
      : [],
  );

  return (
    <>
      <PageHeader
        eyebrow="Find clinics"
        title="Clinic map"
        description="Find participating clinics and the shortest road distance route from your location."
      />
      <RouteFinder clinics={located} />
    </>
  );
}
