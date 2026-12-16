import { AppShell } from "@/components/app-shell";
import { requirePlatformRole } from "@/server/auth";

const nav = [
  { href: "/owner", label: "Dashboard", exact: true },
  { href: "/owner/pets", label: "My pets" },
  { href: "/owner/appointments", label: "Appointments" },
  { href: "/clinics", label: "Find clinics" },
  { href: "/owner/sharing", label: "Record sharing" },
  { href: "/owner/notifications", label: "Notifications" },
  { href: "/owner/assistant", label: "Pet care assistant" },
  { href: "/owner/dog-registration", label: "Dog registration help" },
];

export default async function OwnerLayout({ children }: LayoutProps<"/owner">) {
  const actor = await requirePlatformRole("PET_OWNER");
  return (
    <AppShell nav={nav} user={actor.user} context="Pet owner">
      {children}
    </AppShell>
  );
}
