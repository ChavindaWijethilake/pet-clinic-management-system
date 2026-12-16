import { Badge, EmptyState, Table, Td, Th } from "@/components/ui";
import { formatDateTime } from "@/lib/format";

interface AuditRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  outcome: "SUCCESS" | "DENIED" | "FAILED";
  details: unknown;
  ipAddress: string | null;
  createdAt: Date;
  actor: { name: string; email: string } | null;
  clinic: { name: string } | null;
}

const OUTCOME_TONE = { SUCCESS: "success", DENIED: "danger", FAILED: "warning" } as const;

export function AuditTable({ rows, showClinic = false }: { rows: AuditRow[]; showClinic?: boolean }) {
  if (rows.length === 0) return <EmptyState title="No activity recorded yet" />;
  return (
    <Table>
      <thead>
        <tr>
          <Th>When</Th>
          <Th>Who</Th>
          <Th>Action</Th>
          <Th>Record</Th>
          {showClinic && <Th>Clinic</Th>}
          <Th>Outcome</Th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {rows.map((r) => (
          <tr key={r.id}>
            <Td className="whitespace-nowrap">{formatDateTime(r.createdAt)}</Td>
            <Td>
              {r.actor?.name ?? <span className="text-muted">Unknown</span>}
              {r.actor && <span className="block text-xs text-muted">{r.actor.email}</span>}
            </Td>
            <Td>
              <code className="text-xs">{r.action}</code>
              {r.details != null && (
                <span className="block max-w-xs truncate text-xs text-muted">{JSON.stringify(r.details)}</span>
              )}
            </Td>
            <Td>
              {r.entityType}
              {r.entityId && <span className="block font-mono text-xs text-muted">{r.entityId.slice(0, 8)}</span>}
            </Td>
            {showClinic && <Td>{r.clinic?.name ?? "—"}</Td>}
            <Td>
              <Badge tone={OUTCOME_TONE[r.outcome]}>{r.outcome.toLowerCase()}</Badge>
            </Td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
