import type { Metadata } from "next";
import { listPlatformAudit, platformStats } from "@/server/dal/admin";
import { Building2, ShieldAlert } from "lucide-react";
import { ButtonLink, Card, CardHeader, PageHeader, StatRow, TextLink } from "@/components/ui";
import { AuditTable } from "@/components/audit-table";

export const metadata: Metadata = { title: "Platform dashboard" };

export default async function AdminDashboard() {
  const [stats, denied] = await Promise.all([platformStats(), listPlatformAudit({ outcome: "DENIED", take: 10 })]);

  return (
    <>
      <PageHeader
        title="Platform overview"
        description="Platform administrators manage clinics and accounts. Pet health records are not visible here."
        actions={
          <ButtonLink href="/admin/clinics/new">
            <Building2 aria-hidden="true" />
            Register clinic
          </ButtonLink>
        }
      />
      <StatRow
        items={[
          { label: "Active clinics", value: stats.activeClinics, hint: `${stats.clinics} registered in total` },
          { label: "Pet owners", value: stats.owners },
          { label: "Clinic staff", value: stats.staff },
          { label: "Active pets", value: stats.pets },
          { label: "Appointments", value: stats.appointments, hint: "All time" },
        ]}
      />
      <Card>
        <CardHeader
          title="Recent denied access attempts"
          icon={ShieldAlert}
          description="Requests the platform refused. Review these for misuse."
          action={<TextLink href="/admin/audit?outcome=DENIED">Full audit log</TextLink>}
        />
        <AuditTable rows={denied} showClinic />
      </Card>
    </>
  );
}
