import { Badge, Card, CardTitle, EmptyState } from "@/components/ui";
import { formatDate, formatDateOnly } from "@/lib/format";

interface ConsultationItem {
  id: string;
  consultationDate: Date;
  presentingComplaint: string;
  observations: string | null;
  assessment: string | null;
  treatment: string | null;
  medicationNotes: string | null;
  followUpNotes: string | null;
  weightKg: number | null;
  temperatureC: number | null;
  clinicId: string;
  clinic: { name: string };
  vet: { name: string };
}

interface VaccinationItem {
  id: string;
  vaccineName: string;
  administeredOn: Date;
  batchNumber: string | null;
  dosage: string | null;
  nextDueOn: Date | null;
  notes: string | null;
  clinicId: string;
  clinic: { name: string };
  administeredBy: { name: string };
}

/**
 * Read-only health history. `homeClinicId` marks records from other clinics
 * (shown to vets who see shared records).
 */
export function HealthHistory({
  consultations,
  vaccinations,
  homeClinicId,
  showConsultations = true,
  editHref,
}: {
  consultations: ConsultationItem[];
  vaccinations: VaccinationItem[];
  homeClinicId?: string;
  showConsultations?: boolean;
  editHref?: (consultationId: string) => string | null;
}) {
  const sharedBadge = (clinicId: string) =>
    homeClinicId && clinicId !== homeClinicId ? <Badge tone="warning">Shared record</Badge> : null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardTitle>Vaccinations</CardTitle>
        {vaccinations.length === 0 ? (
          <EmptyState title="No vaccinations recorded" />
        ) : (
          <ul className="divide-y divide-line">
            {vaccinations.map((v) => (
              <li key={v.id} className="py-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-ink">{v.vaccineName}</span>
                  {sharedBadge(v.clinicId)}
                </div>
                <p className="text-muted">
                  Given {formatDateOnly(v.administeredOn)} at {v.clinic.name} by {v.administeredBy.name}
                </p>
                {(v.batchNumber || v.dosage) && (
                  <p className="text-muted">
                    {v.dosage && `Dose: ${v.dosage}`}
                    {v.dosage && v.batchNumber && " · "}
                    {v.batchNumber && `Batch: ${v.batchNumber}`}
                  </p>
                )}
                {v.nextDueOn && <p className="text-ink">Next due: {formatDateOnly(v.nextDueOn)}</p>}
                {v.notes && <p className="mt-1 text-muted">{v.notes}</p>}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {showConsultations && (
        <Card>
          <CardTitle>Consultations</CardTitle>
          {consultations.length === 0 ? (
            <EmptyState title="No consultations recorded" />
          ) : (
            <ul className="space-y-4">
              {consultations.map((c) => {
                const href = editHref?.(c.id);
                return (
                  <li key={c.id} className="rounded-lg border border-line p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-ink">{formatDate(c.consultationDate)}</p>
                      <div className="flex items-center gap-2">
                        {sharedBadge(c.clinicId)}
                        {href && (
                          <a href={href} className="text-xs text-brand-700 hover:underline">
                            Edit
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-muted">
                      {c.clinic.name} · {c.vet.name}
                    </p>
                    <dl className="mt-2 space-y-1">
                      <Row label="Reason" value={c.presentingComplaint} />
                      <Row label="Observations" value={c.observations} />
                      <Row label="Assessment" value={c.assessment} />
                      <Row label="Treatment" value={c.treatment} />
                      <Row label="Medication" value={c.medicationNotes} />
                      <Row label="Follow-up" value={c.followUpNotes} />
                      <Row
                        label="Vitals"
                        value={
                          [c.weightKg && `${c.weightKg} kg`, c.temperatureC && `${c.temperatureC} °C`]
                            .filter(Boolean)
                            .join(" · ") || null
                        }
                      />
                    </dl>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-2">
      <dt className="text-muted">{label}</dt>
      <dd className="whitespace-pre-line text-ink">{value}</dd>
    </div>
  );
}
