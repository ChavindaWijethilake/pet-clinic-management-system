"use client";

import { useEffect, useState } from "react";
import { Field, Input } from "@/components/ui";

interface Slot {
  startsAt: string;
}

interface Loaded {
  key: string;
  slots: Slot[] | null;
  failed: boolean;
}

function sriLankaDate(offsetDays = 0): string {
  return new Date(Date.now() + 330 * 60_000 + offsetDays * 86_400_000).toISOString().slice(0, 10);
}

const timeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", hour: "2-digit", minute: "2-digit" });

/**
 * Date picker plus the list of free slots for that date. The chosen slot is
 * submitted as the hidden `startsAt` field; the server checks it again.
 */
export function SlotPicker({
  clinicId,
  excludeAppointmentId,
  error,
}: {
  clinicId: string;
  excludeAppointmentId?: string;
  error?: string;
}) {
  const [range] = useState(() => ({ min: sriLankaDate(), max: sriLankaDate(60) }));
  const [date, setDate] = useState(range.min);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [selected, setSelected] = useState<{ key: string; startsAt: string } | null>(null);

  // Each clinic/date combination is one request; results for older keys are ignored.
  const key = `${clinicId}|${date}|${excludeAppointmentId ?? ""}`;

  useEffect(() => {
    if (!clinicId || !date) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ date });
    if (excludeAppointmentId) params.set("exclude", excludeAppointmentId);

    fetch(`/api/clinics/${clinicId}/slots?${params}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((body: { data: Slot[] }) => setLoaded({ key, slots: body.data, failed: false }))
      .catch((e: unknown) => {
        if (!(e instanceof DOMException && e.name === "AbortError")) setLoaded({ key, slots: null, failed: true });
      });
    return () => controller.abort();
  }, [clinicId, date, excludeAppointmentId, key]);

  const current = loaded?.key === key ? loaded : null;
  const loading = Boolean(clinicId) && !current;
  const chosen = selected?.key === key ? selected.startsAt : "";

  return (
    <div className="space-y-3">
      <Field label="Date" htmlFor="date" required>
        <Input id="date" type="date" min={range.min} max={range.max} value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>

      <fieldset>
        <legend className="mb-2 block text-sm font-medium text-ink">
          Time <span className="text-danger-ink" aria-hidden="true">*</span>
          <span className="sr-only"> (required)</span>
        </legend>
        <input type="hidden" name="startsAt" value={chosen} />
        {!clinicId ? (
          <p className="text-sm text-muted">Choose a clinic first.</p>
        ) : loading ? (
          <p className="text-sm text-muted" role="status">
            Loading available times…
          </p>
        ) : current?.failed ? (
          <p className="text-sm font-medium text-danger-ink" role="alert">Available times could not be loaded. Please try again.</p>
        ) : !current?.slots || current.slots.length === 0 ? (
          <p className="text-sm text-muted">No free times on this day. The clinic may be closed or fully booked.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {current.slots.map((s) => (
              <label
                key={s.startsAt}
                className={`flex h-10 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium tabular-nums has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600 ${
                  chosen === s.startsAt
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-line-strong/50 bg-surface text-ink hover:border-brand-600 hover:bg-brand-50"
                }`}
              >
                <input
                  type="radio"
                  name="slot"
                  value={s.startsAt}
                  checked={chosen === s.startsAt}
                  onChange={() => setSelected({ key, startsAt: s.startsAt })}
                  className="sr-only"
                />
                {timeFormat.format(new Date(s.startsAt))}
              </label>
            ))}
          </div>
        )}
        {error && <p className="mt-1 text-xs font-medium text-danger-ink">{error}</p>}
      </fieldset>
    </div>
  );
}
