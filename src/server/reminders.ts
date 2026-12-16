import "server-only";
import { prisma } from "@/server/db";
import { notify } from "@/server/notify";
import { currentDueDoses } from "@/server/dal/health-records";
import { formatDateOnly } from "@/lib/format";

/** Days before the due date that owners are reminded. */
export const REMINDER_DAYS_AHEAD = 7;

/**
 * Sends one reminder per vaccination that is due within REMINDER_DAYS_AHEAD days
 * (or already overdue) and has not been reminded yet. Only the latest dose of
 * each vaccine is considered. Safe to run repeatedly.
 */
export async function sendVaccinationReminders(now = new Date()): Promise<{ sent: number }> {
  const today = new Date(now.toISOString().slice(0, 10));
  const until = new Date(today.getTime() + REMINDER_DAYS_AHEAD * 86_400_000);

  const rows = await prisma.vaccination.findMany({
    where: { pet: { isActive: true, owner: { accountStatus: "ACTIVE" } } },
    select: {
      id: true,
      vaccineName: true,
      administeredOn: true,
      nextDueOn: true,
      reminderSentAt: true,
      pet: { select: { id: true, name: true, ownerId: true } },
    },
  });

  const due = currentDueDoses(rows).filter((v) => v.nextDueOn! <= until && v.reminderSentAt === null);

  let sent = 0;
  for (const v of due) {
    // Mark first, so overlapping runs cannot send the same reminder twice.
    const claimed = await prisma.vaccination.updateMany({
      where: { id: v.id, reminderSentAt: null },
      data: { reminderSentAt: now },
    });
    if (claimed.count === 0) continue;

    const overdue = v.nextDueOn! < today;
    await notify({
      userId: v.pet.ownerId,
      type: "VACCINATION_REMINDER",
      subject: overdue ? `${v.pet.name}'s vaccination is overdue` : `${v.pet.name}'s vaccination is due soon`,
      message: `${v.pet.name}'s ${v.vaccineName} vaccination ${overdue ? "was due" : "is due"} on ${formatDateOnly(v.nextDueOn)}. Book an appointment with your clinic.`,
      relatedEntityId: v.pet.id,
    });
    sent++;
  }
  return { sent };
}
