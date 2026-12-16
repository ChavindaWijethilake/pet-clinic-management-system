import type { Metadata } from "next";
import { requireClinicRole } from "@/server/auth";
import { listClinicAudit } from "@/server/dal/admin";
import { PageHeader } from "@/components/ui";
import { AuditTable } from "@/components/audit-table";

export const metadata: Metadata = { title: "Activity log" };

export default async function ClinicAuditPage({ params }: PageProps<"/clinic/[clinicId]/audit">) {
  const { clinicId } = await params;
  await requireClinicRole(clinicId, "CLINIC_ADMIN");
  const rows = await listClinicAudit(clinicId);
  return (
    <>
      <PageHeader title="Activity log" description="The 200 most recent actions at this clinic. Entries cannot be edited or deleted." />
      <AuditTable rows={rows} />
    </>
  );
}
