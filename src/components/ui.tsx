import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import {
  Ban,
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock,
  Info,
  Inbox,
  TriangleAlert,
  UserX,
  type LucideIcon,
} from "lucide-react";
import { Select as ResettableSelect } from "./select";
import { STATUS_TONE, label } from "@/lib/format";

/** Joins class names, skipping empty values. */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

// --- Buttons ---------------------------------------------------------------

type Variant = "primary" | "secondary" | "outline" | "danger" | "ghost";
type Size = "sm" | "md";

const variants: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-200",
  secondary: "bg-brand-50 text-brand-700 hover:bg-brand-100",
  outline: "border border-line-strong/60 bg-surface text-ink hover:bg-subtle",
  danger: "bg-danger-ink text-white hover:bg-[#962019]",
  ghost: "text-brand-700 hover:bg-brand-50",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
};

const buttonBase =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0";

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cx(buttonBase, variants[variant], sizes[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

// --- Layout pieces ---------------------------------------------------------

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** Small line above the title, e.g. the area or parent record. */
  eyebrow?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">{eyebrow}</p>}
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cx("rounded-xl border border-line bg-surface p-5", className)} {...props} />;
}

export function CardTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cx("mb-3 text-[0.9375rem] font-semibold text-ink", className)}>{children}</h2>;
}

/** Panel heading with an optional icon and an action (usually a link) on the right. */
export function CardHeader({
  title,
  icon: Icon,
  action,
  description,
}: {
  title: string;
  icon?: LucideIcon;
  action?: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-[0.9375rem] font-semibold text-ink">
          {Icon && <Icon aria-hidden="true" className="size-4 text-brand-600" />}
          {title}
        </h2>
        {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0 text-sm">{action}</div>}
    </div>
  );
}

/** A small text link used in panel headers ("View all"). */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cx("font-medium text-brand-700 underline-offset-4 hover:underline", className)}
      {...props}
    />
  );
}

/**
 * One compact row of figures. Dashboards show a few numbers here instead of
 * large statistic tiles, so the lists below stay the focus of the page.
 */
export function StatRow({ items }: { items: { label: string; value: ReactNode; hint?: string; tone?: "default" | "attention" }[] }) {
  const cols = ["", "", "sm:grid-cols-2", "sm:grid-cols-3", "sm:grid-cols-4", "sm:grid-cols-3 lg:grid-cols-5"][items.length] ?? "sm:grid-cols-4";
  return (
    // 1px gaps over a line-coloured background draw the dividers between cells.
    <dl
      className={cx(
        "mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line",
        "[&>*:last-child:nth-child(odd)]:col-span-2 sm:[&>*:last-child:nth-child(odd)]:col-span-1",
        cols,
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="bg-surface px-4 py-3">
          <dt className="text-xs font-medium text-muted">{item.label}</dt>
          <dd
            className={cx(
              "mt-0.5 text-xl font-semibold tabular-nums",
              item.tone === "attention" ? "text-warning-ink" : "text-ink",
            )}
          >
            {item.value}
          </dd>
          {item.hint && <dd className="text-xs text-muted">{item.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** Kept for compatibility; new pages use StatRow. */
export function StatCard({ label: text, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <Card>
      <p className="text-sm text-muted">{text}</p>
      <p className="mt-1 text-2xl font-semibold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
  compact = false,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: LucideIcon;
  /** A lighter version for use inside a panel. */
  compact?: boolean;
}) {
  return (
    <div
      className={cx(
        "text-center",
        compact ? "px-4 py-6" : "rounded-xl border border-dashed border-line bg-surface px-6 py-10",
      )}
    >
      <Icon aria-hidden="true" className="mx-auto mb-2 size-5 text-muted" />
      <p className="text-sm font-medium text-ink">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Label/value pairs, laid out in columns. */
export function DetailList({
  items,
  columns = 2,
}: {
  items: { label: string; value: ReactNode }[];
  columns?: 1 | 2 | 3 | 4;
}) {
  const cols = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];
  return (
    <dl className={cx("grid gap-x-6 gap-y-3 text-sm", cols)}>
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-xs font-medium text-muted">{item.label}</dt>
          <dd className="mt-0.5 whitespace-pre-line break-words text-ink">
            {item.value === null || item.value === undefined || item.value === "" ? "—" : item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// --- Feedback --------------------------------------------------------------

type Tone = "info" | "success" | "warning" | "danger";

const alertTones: Record<Tone, { box: string; icon: LucideIcon }> = {
  info: { box: "border-brand-200 bg-brand-50 text-brand-800", icon: Info },
  success: { box: "border-success/30 bg-success-soft text-success-ink", icon: CircleCheck },
  warning: { box: "border-warning/40 bg-warning-soft text-warning-ink", icon: TriangleAlert },
  danger: { box: "border-danger/30 bg-danger-soft text-danger-ink", icon: CircleAlert },
};

export function Alert({ tone = "info", children }: { tone?: Tone; children: ReactNode }) {
  const { box, icon: Icon } = alertTones[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cx("flex gap-3 rounded-lg border px-4 py-3 text-sm", box)}>
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const badgeTones = {
  neutral: "bg-subtle text-ink ring-line",
  brand: "bg-brand-50 text-brand-800 ring-brand-100",
  success: "bg-success-soft text-success-ink ring-success/20",
  warning: "bg-warning-soft text-warning-ink ring-warning/30",
  danger: "bg-danger-soft text-danger-ink ring-danger/20",
} as const;

export type BadgeTone = keyof typeof badgeTones;

export function Badge({
  tone = "neutral",
  icon: Icon,
  children,
}: {
  tone?: BadgeTone;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        badgeTones[tone],
      )}
    >
      {Icon && <Icon aria-hidden="true" className="size-3.5" />}
      {children}
    </span>
  );
}

const STATUS_ICON: Record<string, LucideIcon> = {
  PENDING: Clock,
  CONFIRMED: CircleCheck,
  COMPLETED: CircleCheck,
  CANCELLED: CircleX,
  NO_SHOW: UserX,
  ACTIVE: CircleCheck,
  WITHDRAWN: CircleX,
  EXPIRED: Clock,
  SUSPENDED: Ban,
  INACTIVE: CircleX,
  DEACTIVATED: Ban,
  SUCCESS: CircleCheck,
  DENIED: Ban,
  FAILED: CircleAlert,
};

const OUTCOME_TONE: Record<string, BadgeTone> = { SUCCESS: "success", DENIED: "danger", FAILED: "warning" };

/** A status shown with an icon and words, never by colour alone. */
export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={STATUS_TONE[status] ?? OUTCOME_TONE[status] ?? "neutral"} icon={STATUS_ICON[status]}>
      {label(status)}
    </Badge>
  );
}

// --- Forms -----------------------------------------------------------------

const inputBase =
  "w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:bg-subtle disabled:text-muted aria-[invalid=true]:border-danger-ink";

export function Field({
  label: text,
  htmlFor,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">
        {text}
        {required && (
          <>
            <span className="ml-0.5 text-danger-ink" aria-hidden="true">*</span>
            <span className="sr-only"> (required)</span>
          </>
        )}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="flex items-start gap-1 text-xs font-medium text-danger-ink">
          <CircleAlert aria-hidden="true" className="mt-px size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

/** A titled group of form fields. */
export function FieldGroup({
  legend,
  description,
  step,
  children,
}: {
  legend: string;
  description?: string;
  /** Shows a numbered marker, for forms that read as a short sequence of steps. */
  step?: number;
  children: ReactNode;
}) {
  return (
    <fieldset className="space-y-4 border-t border-line pt-5 first:border-t-0 first:pt-0">
      <legend className="float-left mb-1 flex w-full items-center gap-2.5 text-[0.9375rem] font-semibold text-ink">
        {step !== undefined && (
          <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white">
            {step}
          </span>
        )}
        {step !== undefined && <span className="sr-only">Step {step}: </span>}
        {legend}
      </legend>
      {description && <p className="clear-both text-sm text-muted">{description}</p>}
      <div className="clear-both space-y-4">{children}</div>
    </fieldset>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cx(inputBase, "h-10", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <ResettableSelect className={cx(inputBase, "h-10 pr-8", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={3} className={cx(inputBase, "py-2", className)} {...props} />;
}

// --- Tables ----------------------------------------------------------------

export function Table({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="min-w-full divide-y divide-line text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        {children}
      </table>
    </div>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cx("bg-subtle px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted", className)}
    >
      {children}
    </th>
  );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cx("px-4 py-3 align-top text-ink", className)}>{children}</td>;
}
