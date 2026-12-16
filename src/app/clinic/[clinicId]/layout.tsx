import { notFound } from "next/navigation";
import { AppShell, type NavItem } from "@/components/app-shell";
import { getActor } from "@/server/auth";
import { getClinicForStaff } from "@/server/dal/clinics";
import { rolesAtClinic } from "@/server/permissions";
import { label } from "@/lib/format";

export default async function ClinicLayout({ children, params }: LayoutProps<"/clinic/[clinicId]">) {
  const { clinicId } = await params;
  const actor = await getActor();
  const roles = rolesAtClinic(actor, clinicId);
  if (roles.length === 0) notFound();

  const clinic = await getClinicForStaff(clinicId);
  if (!clinic) notFound();

  const base = `/clinic/${clinicId}`;
  const nav: NavItem[] = [
    { href: base, label: "Dashboard", exact: true },
    { href: `${base}/appointments`, label: "Appointments" },
  ];
  if (roles.includes("VET")) nav.push({ href: `${base}/patients`, label: "Patients and records" });
  if (roles.includes("CLINIC_ADMIN")) {
    nav.push(
      { href: `${base}/profile`, label: "Clinic profile" },
      { href: `${base}/staff`, label: "Staff" },
      { href: `${base}/audit`, label: "Activity log" },
    );
  }
  if (actor.memberships.length > 1) nav.push({ href: "/clinic", label: "Switch clinic", exact: true });

  return (
    <AppShell nav={nav} user={actor.user} context={`${clinic.name} · ${roles.map(label).join(", ")}`}>
      {children}
    </AppShell>
  );
}
