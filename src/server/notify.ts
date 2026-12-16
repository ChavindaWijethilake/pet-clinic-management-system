import "server-only";
import { prisma } from "@/server/db";
import type { NotificationType } from "@/generated/prisma/client";

/**
 * Stores an in-app notification and attempts email delivery.
 * The delivery result is recorded on the notification so failures are visible.
 * Notification text must stay general: no clinical details are sent by email.
 */
export async function notify(params: {
  userId: string;
  type: NotificationType;
  subject: string;
  message: string;
  relatedEntityId?: string;
}): Promise<void> {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        subject: params.subject,
        message: params.message,
        relatedEntityId: params.relatedEntityId ?? null,
      },
      select: { id: true, user: { select: { email: true } } },
    });

    const result = await sendEmail(notification.user.email, params.subject, params.message);
    await prisma.notification.update({
      where: { id: notification.id },
      data: result.ok
        ? { deliveryStatus: "SENT", sentAt: new Date() }
        : { deliveryStatus: "FAILED", failureReason: result.error.slice(0, 300) },
    });
  } catch (error) {
    // A notification problem must not undo the action that triggered it.
    console.error("Notification failed", { type: params.type, error });
  }
}

type SendResult = { ok: true } | { ok: false; error: string };

/**
 * Sends an email through the Resend HTTP API when RESEND_API_KEY is set.
 * Without a key (local development) the email is written to the server log.
 */
async function sendEmail(to: string, subject: string, text: string): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Pet Clinic <no-reply@example.com>";

  if (!apiKey) {
    console.info(`[email:dev] to=${to} subject="${subject}"`);
    return { ok: true };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return { ok: false, error: `Email provider returned ${response.status}` };
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Unknown email error" };
  }
}

// --- In-app notification list --------------------------------------------

export async function listNotifications(userId: string, take = 50) {
  return prisma.notification.findMany({
    where: { userId },
    select: { id: true, type: true, subject: true, message: true, readAt: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function countUnread(userId: string) {
  return prisma.notification.count({ where: { userId, readAt: null } });
}

export async function markAllRead(userId: string) {
  await prisma.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
}
