import type { Metadata } from "next";
import { requireClinicRole } from "@/server/auth";
import { listClinicStaff } from "@/server/dal/clinics";
import { Badge, Card, CardTitle, PageHeader, Table, Td, Th } from "@/components/ui";
import { STATUS_TONE, formatDate, label } from "@/lib/format";
import { AddStaffForm, StaffStatusButton } from "./forms";

export const metadata: Metadata = { title: "Staff" };

export default async function StaffPage({ params }: PageProps<"/clinic/[clinicId]/staff">) {
  const { clinicId } = await params;
  const actor = await requireClinicRole(clinicId, "CLINIC_ADMIN");
  const staff = await listClinicStaff(clinicId);

  return (
    <>
      <PageHeader title="Staff" description="People who can sign in to this clinic, and what they can do." />
      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Role</Th>
            <Th>Since</Th>
            <Th>Status</Th>
            <Th />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {staff.map((s) => (
            <tr key={s.id}>
              <Td>{s.user.name}</Td>
              <Td>{s.user.email}</Td>
              <Td>{label(s.role)}</Td>
              <Td>{formatDate(s.createdAt)}</Td>
              <Td>
                <Badge tone={STATUS_TONE[s.status]}>{label(s.status)}</Badge>
              </Td>
              <Td>
                {s.user.id !== actor.userId && (
                  <StaffStatusButton clinicId={clinicId} staffId={s.id} active={s.status === "ACTIVE"} />
                )}
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Card className="mt-6 max-w-3xl">
        <CardTitle>Add a staff member</CardTitle>
        <AddStaffForm clinicId={clinicId} />
      </Card>
    </>
  );
}
