import { Building2, LayoutDashboard, ScrollText, Users } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";
import { requirePlatformRole } from "@/server/auth";

const nav: NavItem[] = [
  { href: "/admin", label: "Overview", exact: true, icon: <LayoutDashboard /> },
  { href: "/admin/clinics", label: "Clinics", icon: <Building2 /> },
  { href: "/admin/users", label: "Users", icon: <Users /> },
  { href: "/admin/audit", label: "Audit log", icon: <ScrollText /> },
];

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const actor = await requirePlatformRole("PLATFORM_ADMIN");
  return (
    <AppShell nav={nav} user={actor.user} context="Platform administration" contextDetail="Clinics and accounts">
      {children}
    </AppShell>
  );
}
