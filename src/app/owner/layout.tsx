import { Bell, Bot, CalendarDays, FileCheck2, House, PawPrint, Search, Share2 } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";
import { requirePlatformRole } from "@/server/auth";
import { countUnread } from "@/server/notify";

export default async function OwnerLayout({ children }: LayoutProps<"/owner">) {
  const actor = await requirePlatformRole("PET_OWNER");
  const unread = await countUnread(actor.userId);

  const nav: NavItem[] = [
    { href: "/owner", label: "Home", exact: true, icon: <House /> },
    { href: "/owner/pets", label: "My pets", icon: <PawPrint /> },
    { href: "/owner/appointments", label: "Appointments", icon: <CalendarDays /> },
    { href: "/clinics", label: "Find clinics", icon: <Search /> },
    { href: "/owner/sharing", label: "Record sharing", icon: <Share2 /> },
    { href: "/owner/notifications", label: "Notifications", icon: <Bell />, badge: unread },
    { href: "/owner/assistant", label: "Pet care assistant", icon: <Bot /> },
    { href: "/owner/dog-registration", label: "Dog registration help", icon: <FileCheck2 /> },
  ];

  return (
    <AppShell nav={nav} user={actor.user} context="Pet owner">
      {children}
    </AppShell>
  );
}
