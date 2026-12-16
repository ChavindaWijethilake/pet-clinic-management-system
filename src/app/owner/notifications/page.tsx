import type { Metadata } from "next";
import { NotificationsView } from "@/components/notifications-view";

export const metadata: Metadata = { title: "Notifications" };

export default function OwnerNotificationsPage() {
  return <NotificationsView path="/owner/notifications" />;
}
