import { InView } from "@/components/home/in-view";

const visits = [
  { time: "09:00", pet: "Max", reason: "Annual check-up", vet: "Dr Perera", confirms: true },
  { time: "09:30", pet: "Milo", reason: "Vaccination", vet: "Dr Perera", confirms: false },
  { time: "10:30", pet: "Pixie", reason: "Dental check", vet: "Dr Fernando", confirms: true },
  { time: "11:15", pet: "Kiki", reason: "Wing and beak check", vet: "Dr Fernando", confirms: true },
];

/**
 * An illustration of a clinic's day: requests arrive as Pending and are
 * confirmed one by one when the section scrolls into view.
 */
export function SchedulePreview() {
  return (
    <InView className="schedule rounded-3xl bg-white p-5 shadow-xl shadow-brand-800/10 ring-1 ring-line sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-lg font-semibold text-ink">Today&apos;s appointments</p>
        <p className="text-xs text-muted">Example clinic</p>
      </div>
      <ul className="mt-4 divide-y divide-line" role="list">
        {visits.map((v, i) => (
          <li key={v.time} className="schedule-row grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 py-3" style={{ ["--i" as string]: i }}>
            <span className="font-display text-sm font-semibold text-brand-700">{v.time}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-ink">
                {v.pet}, {v.reason.toLowerCase()}
              </span>
              <span className="block text-xs text-muted">{v.vet}</span>
            </span>
            <span className="relative grid text-[11px] font-semibold">
              {v.confirms ? (
                <>
                  <span className="status-pending col-start-1 row-start-1 rounded-full bg-amber-50 px-2.5 py-1 text-center text-warning ring-1 ring-amber-200">
                    Pending
                  </span>
                  <span className="status-confirmed col-start-1 row-start-1 rounded-full bg-brand-50 px-2.5 py-1 text-center text-brand-700 ring-1 ring-brand-200">
                    Confirmed
                  </span>
                </>
              ) : (
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-center text-brand-700 ring-1 ring-brand-200">Confirmed</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </InView>
  );
}
