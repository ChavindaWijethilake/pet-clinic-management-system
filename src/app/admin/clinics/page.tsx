import type { Metadata } from "next";
import Link from "next/link";
import { listAllClinicsForAdmin } from "@/server/dal/clinics";
import { Badge, ButtonLink, EmptyState, PageHeader, Table, Td, Th } from "@/components/ui";
import { STATUS_TONE, formatDate, label } from "@/lib/format";

export const metadata: Metadata = { title: "Clinics" };

export default async function AdminClinicsPage() {
  const clinics = await listAllClinicsForAdmin();
  return (
    <>
      <PageHeader title="Clinics" actions={<ButtonLink href="/admin/clinics/new">Register clinic</ButtonLink>} />
      {clinics.length === 0 ? (
        <EmptyState title="No clinics registered" />
      ) : (
        <Table>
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
                  <Badge tone={STATUS_TONE[c.status]}>{label(c.status)}</Badge>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
