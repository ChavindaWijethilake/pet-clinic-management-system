import type { Metadata } from "next";
import { listPlatformAudit } from "@/server/dal/admin";
import { Button, PageHeader, Select } from "@/components/ui";
import { AuditTable } from "@/components/audit-table";

export const metadata: Metadata = { title: "Audit log" };

const OUTCOMES = ["SUCCESS", "DENIED", "FAILED"] as const;

export default async function AdminAuditPage({ searchParams }: PageProps<"/admin/audit">) {
  const sp = await searchParams;
  const outcome = OUTCOMES.find((o) => o === sp.outcome);
  const rows = await listPlatformAudit({ outcome });
  return (
    <>
      <PageHeader title="Audit log" description="The 200 most recent actions across the platform. Entries cannot be edited or deleted." />
      <form className="mb-4 flex items-end gap-2">
        <label htmlFor="outcome" className="sr-only">
          Outcome
        </label>
        <Select id="outcome" name="outcome" defaultValue={outcome ?? ""} className="max-w-xs">
          <option value="">All outcomes</option>
          {OUTCOMES.map((o) => (
            <option key={o} value={o}>
              {o.toLowerCase()}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>
      <AuditTable rows={rows} showClinic />
    </>
  );
}
