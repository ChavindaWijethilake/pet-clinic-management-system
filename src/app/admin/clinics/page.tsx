import type { Metadata } from "next";
import Link from "next/link";
import { listAllClinicsForAdmin } from "@/server/dal/clinics";
import { Building2 } from "lucide-react";
import { ButtonLink, EmptyState, PageHeader, StatusBadge, Table, Td, Th } from "@/components/ui";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Clinics" };

export default async function AdminClinicsPage() {
  const clinics = await listAllClinicsForAdmin();
  return (
    <>
      <PageHeader
        title="Clinics"
        description="Participating clinics. Each clinic manages its own staff, schedule and records."
        actions={
          <ButtonLink href="/admin/clinics/new">
            <Building2 aria-hidden="true" />
            Register clinic
          </ButtonLink>
        }
      />
      {clinics.length === 0 ? (
        <EmptyState icon={Building2} title="No clinics registered" />
      ) : (
        <Table caption="Registered clinics">
          <thead>
            <tr>
              <Th>Clinic</Th>
              <Th>City</Th>
              <Th>Staff</Th>
              <Th>Appointments</Th>
              <Th>Registered</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {clinics.map((c) => (
              <tr key={c.id}>
                <Td>
                  <Link href={`/admin/clinics/${c.id}`} className="font-medium text-brand-700 hover:underline">
                    {c.name}
                  </Link>
                </Td>
                <Td>{c.city}</Td>
                <Td>{c._count.staff}</Td>
                <Td>{c._count.appointments}</Td>
                <Td>{formatDate(c.createdAt)}</Td>
                <Td>
                  <StatusBadge status={c.status} />
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
