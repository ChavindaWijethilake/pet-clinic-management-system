import { revalidatePath } from "next/cache";
import { getActor } from "@/server/auth";
import { listNotifications, markAllRead } from "@/server/notify";
import { Bell, BellDot, CheckCheck } from "lucide-react";
import { Badge, Button, EmptyState, PageHeader, cx } from "@/components/ui";
import { formatDateTime } from "@/lib/format";

/** Notification list shared by every role's area. */
export async function NotificationsView({ path }: { path: string }) {
  const actor = await getActor();
  const notifications = await listNotifications(actor.userId);

  async function markRead() {
    "use server";
    const current = await getActor();
    await markAllRead(current.userId);
    revalidatePath(path);
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        actions={
          notifications.some((n) => !n.readAt) ? (
            <form action={markRead}>
              <Button type="submit" variant="outline">
                <CheckCheck aria-hidden="true" />
                Mark all as read
              </Button>
            </form>
          ) : null
        }
      />
      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications yet" description="Appointment updates and vaccination reminders will appear here." />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {notifications.map((n) => (
            <li key={n.id} className={cx("flex items-start gap-4 px-5 py-4", !n.readAt && "bg-brand-50/60")}>
              {n.readAt ? (
                <Bell aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
              ) : (
                <BellDot aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">{n.subject}</p>
                <p className="text-sm text-muted">{n.message}</p>
                <p className="mt-1 text-xs text-muted">{formatDateTime(n.createdAt)}</p>
              </div>
              {!n.readAt && <Badge tone="brand">New</Badge>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
