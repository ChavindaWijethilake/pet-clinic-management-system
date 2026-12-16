import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getClinicForAdmin } from "@/server/dal/clinics";
import { Building2, Power, Users } from "lucide-react";
import { Alert, Button, Card, CardHeader, PageHeader, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { label } from "@/lib/format";
import { EditClinicForm } from "../forms";
import { setClinicStatusAction } from "../actions";

export const metadata: Metadata = { title: "Clinic" };

export default async function AdminClinicPage({ params, searchParams }: PageProps<"/admin/clinics/[clinicId]">) {
  const { clinicId } = await params;
  const { created } = await searchParams;
  const clinic = await getClinicForAdmin(clinicId);
  if (!clinic) notFound();
  const s = (v: unknown) => (v == null ? "" : String(v));

  return (
    <>
      <PageHeader
        eyebrow="Clinics"
        title={clinic.name}
        description={`${clinic.addressLine}, ${clinic.city}`}
        actions={<StatusBadge status={clinic.status} />}
      />
      {created && (
        <div className="mb-4">
          <Alert tone="success">Clinic registered. Share the administrator&apos;s temporary password with them privately.</Alert>
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Details" icon={Building2} />
          <EditClinicForm
            clinicId={clinic.id}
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
            <CardHeader title="Status" icon={Power} />
            <p className="mb-3">
              <StatusBadge status={clinic.status} />
            </p>
            <p className="mb-3 text-sm text-muted">
              Suspended clinics are hidden from owners, cannot take bookings, and their staff lose access.
            </p>
            <form action={setClinicStatusAction.bind(null, clinic.id)} className="flex flex-wrap gap-2">
              {clinic.status !== "ACTIVE" && (
                <Button type="submit" name="status" value="ACTIVE">
                  Activate
                </Button>
              )}
              {clinic.status !== "SUSPENDED" && (
                <ConfirmButton
                  label="Suspend"
                  variant="danger"
                  name="status"
                  value="SUSPENDED"
                  title={`Suspend ${clinic.name}?`}
                  description="The clinic disappears from the directory, cannot take bookings, and its staff lose access until it is activated again. Its records are kept."
                  confirmLabel="Suspend clinic"
                  cancelLabel="Keep active"
                  pendingText="Suspending…"
                />
              )}
            </form>
          </Card>
          <Card>
            <CardHeader title="Staff" icon={Users} />
            <ul className="space-y-2 text-sm">
              {clinic.staff.map((m) => (
                <li key={m.id}>
                  <span className="font-medium">{m.user.name}</span> · {label(m.role)}
                  {m.status !== "ACTIVE" && <span className="text-muted"> (inactive)</span>}
                  <span className="block text-xs text-muted">{m.user.email}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
