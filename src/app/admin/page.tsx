import type { Metadata } from "next";
import { listPlatformAudit, platformStats } from "@/server/dal/admin";
import { ButtonLink, Card, CardTitle, PageHeader, StatCard } from "@/components/ui";
import { AuditTable } from "@/components/audit-table";

export const metadata: Metadata = { title: "Platform dashboard" };

export default async function AdminDashboard() {
  const [stats, denied] = await Promise.all([platformStats(), listPlatformAudit({ outcome: "DENIED", take: 10 })]);

  return (
    <>
      <PageHeader
        title="Platform overview"
        description="Platform administrators manage clinics and accounts. Pet health records are not visible here."
        actions={<ButtonLink href="/admin/clinics/new">Register clinic</ButtonLink>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Active clinics" value={stats.activeClinics} hint={`${stats.clinics} registered in total`} />
        <StatCard label="Pet owners" value={stats.owners} />
        <StatCard label="Clinic staff" value={stats.staff} />
        <StatCard label="Active pets" value={stats.pets} />
        <StatCard label="Appointments" value={stats.appointments} hint="All time" />
      </div>
      <Card className="mt-6">
        <CardTitle>Recent denied access attempts</CardTitle>
        <AuditTable rows={denied} showClinic />
      </Card>
    </>
  );
}
