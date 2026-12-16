import type { Metadata } from "next";
import { UserPlus } from "lucide-react";
import { requireClinicRole } from "@/server/auth";
import { listClinicStaff } from "@/server/dal/clinics";
import { Badge, Card, CardHeader, PageHeader, StatusBadge, Table, Td, Th } from "@/components/ui";
import { formatDate, label } from "@/lib/format";
import { AddStaffForm, StaffStatusButton } from "./forms";

export const metadata: Metadata = { title: "Staff" };

export default async function StaffPage({ params }: PageProps<"/clinic/[clinicId]/staff">) {
  const { clinicId } = await params;
  const actor = await requireClinicRole(clinicId, "CLINIC_ADMIN");
  const staff = await listClinicStaff(clinicId);

  return (
    <>
      <PageHeader title="Staff" description="People who can sign in to this clinic, and what each role can do." />
      <Table caption="Clinic staff">
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Role</Th>
            <Th>Since</Th>
            <Th>Status</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {staff.map((s) => (
            <tr key={s.id}>
              <Td>
                <span className="font-medium">{s.user.name}</span>
                {s.user.id === actor.userId && <span className="ml-1 text-xs text-muted">(you)</span>}
                <span className="block text-xs text-muted">{s.user.email}</span>
              </Td>
              <Td>
                <Badge tone={s.role === "VET" ? "brand" : "neutral"}>{label(s.role)}</Badge>
              </Td>
              <Td className="whitespace-nowrap">{formatDate(s.createdAt)}</Td>
              <Td>
                <StatusBadge status={s.status} />
              </Td>
              <Td className="text-right">
                {s.user.id !== actor.userId && (
                  <StaffStatusButton clinicId={clinicId} staffId={s.id} active={s.status === "ACTIVE"} name={s.user.name} />
                )}
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
      <p className="mt-2 text-xs text-muted">
        Vets write clinical records. Assistants manage appointments only. Clinic administrators manage the profile, staff
        and activity log, and do not see clinical records unless they are also vets.
      </p>

      <Card className="mt-6 max-w-3xl p-6">
        <CardHeader title="Add a staff member" icon={UserPlus} />
        <AddStaffForm clinicId={clinicId} />
      </Card>
    </>
  );
}
