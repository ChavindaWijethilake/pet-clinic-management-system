import { revalidatePath } from "next/cache";
import { getActor } from "@/server/auth";
import { listNotifications, markAllRead } from "@/server/notify";
import { Badge, Button, EmptyState, PageHeader } from "@/components/ui";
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
                Mark all as read
              </Button>
            </form>
          ) : null
        }
      />
      {notifications.length === 0 ? (
        <EmptyState title="No notifications yet" />
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-white">
          {notifications.map((n) => (
            <li key={n.id} className="flex items-start justify-between gap-4 px-5 py-4">
              <div>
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
