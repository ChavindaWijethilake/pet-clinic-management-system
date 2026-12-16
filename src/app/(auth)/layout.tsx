import { CalendarCheck, PawPrint, Share2 } from "lucide-react";
import { Logo } from "@/components/public-header";

const points = [
  { icon: PawPrint, text: "One profile and health history for each of your pets" },
  { icon: CalendarCheck, text: "Book free times at participating clinics; the clinic confirms" },
  { icon: Share2, text: "You decide which other clinics may see the history" },
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-line bg-surface lg:grid-cols-[1fr_1.1fr]">
        {/* Context panel, wide screens only */}
        <aside className="hidden flex-col justify-between gap-8 bg-brand-800 p-10 text-white lg:flex">
          <div>
            <p className="font-display text-2xl font-semibold leading-tight">
              Pet healthcare across clinics in Kandy, Katugastota and Peradeniya.
            </p>
            <ul className="mt-8 space-y-4">
              {points.map(({ icon: Icon, text }) => (
                <li key={text} className="flex gap-3 text-sm text-brand-100">
                  <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-brand-100">
            Clinic staff accounts are created by their clinic administrator.
          </p>
        </aside>
        <div className="p-6 sm:p-10">
          <div className="mb-8">
            <Logo />
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}
