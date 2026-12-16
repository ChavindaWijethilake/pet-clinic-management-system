import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireClinicRole } from "@/server/auth";
import { getClinicForStaff } from "@/server/dal/clinics";
import { Badge, Button, Card, CardTitle, PageHeader } from "@/components/ui";
import { AddServiceForm, HoursForm, ProfileForm } from "./forms";
import { toggleServiceAction } from "./actions";

export const metadata: Metadata = { title: "Clinic profile" };

export default async function ClinicProfilePage({ params }: PageProps<"/clinic/[clinicId]/profile">) {
  const { clinicId } = await params;
  await requireClinicRole(clinicId, "CLINIC_ADMIN");
  const clinic = await getClinicForStaff(clinicId);
  if (!clinic) notFound();
  const s = (v: unknown) => (v == null ? "" : String(v));

  return (
    <>
      <PageHeader title="Clinic profile" description="These details are shown to pet owners on the public clinic page." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardTitle>Details</CardTitle>
          <ProfileForm
            clinicId={clinicId}
            defaults={{
              name: clinic.name,
              description: s(clinic.description),
              addressLine: clinic.addressLine,
              city: clinic.city,
              phoneNumber: s(clinic.phoneNumber),
              email: s(clinic.email),
              latitude: s(clinic.latitude),
              longitude: s(clinic.longitude),
              appointmentSlotMinutes: s(clinic.appointmentSlotMinutes),
            }}
          />
        </Card>
        <div className="space-y-6">
          <Card>
            <CardTitle>Opening hours</CardTitle>
            <p className="mb-3 text-sm text-muted">Appointment slots are offered only within these hours.</p>
            <HoursForm clinicId={clinicId} hours={clinic.openingHours} />
          </Card>
          <Card>
            <CardTitle>Services</CardTitle>
            <ul className="mb-4 divide-y divide-line">
              {clinic.services.map((svc) => (
                <li key={svc.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <div>
                    <span className="font-medium">{svc.name}</span>
                    {!svc.isActive && (
                      <span className="ml-2">
                        <Badge>Hidden</Badge>
                      </span>
                    )}
                    {svc.description && <p className="text-muted">{svc.description}</p>}
                  </div>
                  <form action={toggleServiceAction.bind(null, clinicId)}>
                    <input type="hidden" name="serviceId" value={svc.id} />
                    <input type="hidden" name="isActive" value={svc.isActive ? "false" : "true"} />
                    <Button type="submit" variant="ghost" className="text-xs">
                      {svc.isActive ? "Hide" : "Show"}
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
            <AddServiceForm clinicId={clinicId} />
          </Card>
        </div>
      </div>
    </>
  );
}
