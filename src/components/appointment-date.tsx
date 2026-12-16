/**
 * A small calendar-style date block ("MAR / 14 / Thu") in Sri Lanka time.
 * Screen readers get the full date as text instead of the three pieces.
 */
export function AppointmentDate({ date }: { date: Date }) {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", ...options }).format(date);
  return (
    <span className="shrink-0">
      <span className="sr-only">{part({ weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
      <span
        aria-hidden="true"
        className="grid w-12 overflow-hidden rounded-lg border border-line bg-surface text-center leading-none"
      >
        <span className="bg-brand-600 py-1 text-[0.625rem] font-semibold uppercase tracking-wide text-white">
          {part({ month: "short" })}
        </span>
        <span className="pt-1.5 text-lg font-semibold tabular-nums text-ink">{part({ day: "numeric" })}</span>
        <span className="pb-1.5 text-[0.625rem] text-muted">{part({ weekday: "short" })}</span>
      </span>
    </span>
  );
}
