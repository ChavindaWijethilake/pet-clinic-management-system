import { CalendarClock, Pencil, Share2, Stethoscope, Syringe } from "lucide-react";
import { Badge, Card, CardHeader, EmptyState, cx } from "@/components/ui";
import { Tabs } from "@/components/tabs";
import { formatDate, formatDateOnly } from "@/lib/format";
import { todayInSriLanka } from "@/lib/scheduling";
import { dueVaccines } from "@/lib/ui-dates";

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

type Entry =
  | { kind: "consultation"; date: Date; item: ConsultationItem }
  | { kind: "vaccination"; date: Date; item: VaccinationItem };

/**
 * Read-only health history: vaccinations that are due, then a date-ordered
 * timeline that can be filtered by record type. `homeClinicId` marks records
 * written at other clinics (vets see these only with the owner's consent).
 */
export function HealthHistory({
  consultations,
  vaccinations,
  homeClinicId,
  showConsultations = true,
  editHref,
  today = todayInSriLanka(),
}: {
  consultations: ConsultationItem[];
  vaccinations: VaccinationItem[];
  homeClinicId?: string;
  showConsultations?: boolean;
  editHref?: (consultationId: string) => string | null;
  /** Sri Lanka local date; can be fixed for previews. */
  today?: string;
}) {
  const due = dueVaccines(vaccinations, today);
  const shared = (clinicId: string) => Boolean(homeClinicId && clinicId !== homeClinicId);

  const entries: Entry[] = [
    ...(showConsultations ? consultations.map((c) => ({ kind: "consultation" as const, date: c.consultationDate, item: c })) : []),
    ...vaccinations.map((v) => ({ kind: "vaccination" as const, date: v.administeredOn, item: v })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const timeline = (list: Entry[], empty: string) =>
    list.length === 0 ? (
      <EmptyState compact title={empty} />
    ) : (
      <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[1.1875rem] before:top-2 before:w-px before:bg-line">
        {list.map((e) =>
          e.kind === "consultation" ? (
            <ConsultationEntry key={e.item.id} c={e.item} shared={shared(e.item.clinicId)} href={editHref?.(e.item.id) ?? null} />
          ) : (
            <VaccinationEntry key={e.item.id} v={e.item} shared={shared(e.item.clinicId)} />
          ),
        )}
      </ol>
    );

  return (
    <div className="space-y-6">
      {due.length > 0 && (
        <Card>
          <CardHeader title="Vaccinations due" icon={CalendarClock} description="Based on the latest dose of each vaccine." />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {due.map((v) => (
              <li
                key={v.id}
                className={cx(
                  "rounded-lg border px-4 py-3 text-sm",
                  v.state === "OVERDUE" ? "border-danger/30 bg-danger-soft" : v.state === "DUE_SOON" ? "border-warning/40 bg-warning-soft" : "border-line bg-subtle",
                )}
              >
                <p className="font-medium text-ink">{v.vaccineName}</p>
                <p className="text-muted">Due {formatDateOnly(v.nextDueOn)}</p>
                <div className="mt-2">
                  {v.state === "OVERDUE" ? (
                    <Badge tone="danger" icon={CalendarClock}>Overdue</Badge>
                  ) : v.state === "DUE_SOON" ? (
                    <Badge tone="warning" icon={CalendarClock}>Due within 30 days</Badge>
                  ) : (
                    <Badge tone="neutral" icon={CalendarClock}>Scheduled</Badge>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <CardHeader title="Health history" icon={Stethoscope} description="Newest first." />
        {showConsultations ? (
          <Tabs
            label="Filter health history"
            tabs={[
              { id: "all", label: "All records", count: entries.length, content: timeline(entries, "No health records yet") },
              {
                id: "consultations",
                label: "Consultations",
                count: consultations.length,
                content: timeline(entries.filter((e) => e.kind === "consultation"), "No consultations recorded"),
              },
              {
                id: "vaccinations",
                label: "Vaccinations",
                count: vaccinations.length,
                content: timeline(entries.filter((e) => e.kind === "vaccination"), "No vaccinations recorded"),
              },
            ]}
          />
        ) : (
          timeline(entries, "No vaccinations recorded")
        )}
      </Card>
    </div>
  );
}

function Marker({ kind }: { kind: Entry["kind"] }) {
  const Icon = kind === "consultation" ? Stethoscope : Syringe;
  return (
    <span
      aria-hidden="true"
      className={cx(
        "relative z-10 grid size-10 shrink-0 place-items-center rounded-full ring-4 ring-surface",
        kind === "consultation" ? "bg-brand-100 text-brand-700" : "bg-success-soft text-success-ink",
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}

function SharedBadge() {
  return (
    <Badge tone="warning" icon={Share2}>
      Shared record
    </Badge>
  );
}

function ConsultationEntry({ c, shared, href }: { c: ConsultationItem; shared: boolean; href: string | null }) {
  const vitals = [c.weightKg && `${c.weightKg} kg`, c.temperatureC && `${c.temperatureC} °C`].filter(Boolean).join(" · ");
  const plan = [
    { label: "Treatment", value: c.treatment },
    { label: "Medication", value: c.medicationNotes },
    { label: "Follow-up", value: c.followUpNotes },
  ];
  return (
    <li className="flex gap-4">
      <Marker kind="consultation" />
      <article className="min-w-0 flex-1 rounded-lg border border-line p-4 text-sm">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Consultation</p>
            <h3 className="font-semibold text-ink">{formatDate(c.consultationDate)}</h3>
            <p className="text-muted">
              {c.clinic.name} · {c.vet.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {shared && <SharedBadge />}
            {href && (
              <a href={href} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-brand-700 hover:bg-brand-50">
                <Pencil aria-hidden="true" className="size-3.5" />
                Edit
              </a>
            )}
          </div>
        </header>
        {/* Grouped as Subjective / Objective / Assessment / Plan */}
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <Soap title="Reason for visit" lines={[{ value: c.presentingComplaint }]} />
          <Soap title="Findings" lines={[{ value: c.observations }, { label: "Vitals", value: vitals || null }]} />
          <Soap title="Assessment" lines={[{ value: c.assessment }]} />
          <Soap title="Plan" lines={plan} />
        </dl>
      </article>
    </li>
  );
}

function Soap({ title, lines }: { title: string; lines: { label?: string; value: string | null }[] }) {
  const present = lines.filter((l) => l.value);
  if (present.length === 0) return null;
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-muted">{title}</dt>
      <dd className="mt-0.5 space-y-1 text-ink">
        {present.map((l, i) => (
          <p key={i} className="whitespace-pre-line break-words">
            {l.label && <span className="font-medium">{l.label}: </span>}
            {l.value}
          </p>
        ))}
      </dd>
    </div>
  );
}

function VaccinationEntry({ v, shared }: { v: VaccinationItem; shared: boolean }) {
  return (
    <li className="flex gap-4">
      <Marker kind="vaccination" />
      <article className="min-w-0 flex-1 rounded-lg border border-line p-4 text-sm">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Vaccination</p>
            <h3 className="font-semibold text-ink">{v.vaccineName}</h3>
            <p className="text-muted">
              Given {formatDateOnly(v.administeredOn)} at {v.clinic.name} by {v.administeredBy.name}
            </p>
          </div>
          {shared && <SharedBadge />}
        </header>
        {(v.dosage || v.batchNumber || v.nextDueOn || v.notes) && (
          <p className="mt-2 text-muted">
            {[v.dosage && `Dose: ${v.dosage}`, v.batchNumber && `Batch: ${v.batchNumber}`, v.nextDueOn && `Next due: ${formatDateOnly(v.nextDueOn)}`]
              .filter(Boolean)
              .join(" · ")}
            {v.notes && <span className="mt-1 block text-ink">{v.notes}</span>}
          </p>
        )}
      </article>
    </li>
  );
}
