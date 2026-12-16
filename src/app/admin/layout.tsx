import { AppShell } from "@/components/app-shell";
import { requirePlatformRole } from "@/server/auth";

const nav = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/clinics", label: "Clinics" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/audit", label: "Audit log" },
];

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const actor = await requirePlatformRole("PLATFORM_ADMIN");
  return (
    <AppShell nav={nav} user={actor.user} context="Platform administrator">
      {children}
    </AppShell>
  );
}
