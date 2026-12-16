import "server-only";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { getActor } from "@/server/auth";
import { audit } from "@/server/audit";
import { canViewClinicAudit, canViewPlatformAudit, isPlatformAdmin } from "@/server/permissions";
import { ForbiddenError } from "@/server/dal/clinics";

/** Platform-wide counts. Contains no healthcare content. */
export async function platformStats() {
  const actor = await getActor();
  if (!isPlatformAdmin(actor)) notFound(); // reads: hide the page rather than reveal it exists
  const [owners, staff, clinics, activeClinics, pets, appointments] = await Promise.all([
    prisma.user.count({ where: { role: "PET_OWNER" } }),
    prisma.user.count({ where: { role: "CLINIC_STAFF" } }),
    prisma.clinic.count(),
    prisma.clinic.count({ where: { status: "ACTIVE" } }),
    prisma.pet.count({ where: { isActive: true } }),
    prisma.appointment.count(),
  ]);
  return { owners, staff, clinics, activeClinics, pets, appointments };
}

export async function listUsers(params: { q?: string; role?: "PLATFORM_ADMIN" | "PET_OWNER" | "CLINIC_STAFF" }) {
  const actor = await getActor();
  if (!isPlatformAdmin(actor)) notFound(); // reads: hide the page rather than reveal it exists
  const q = params.q?.trim();
  return prisma.user.findMany({
    where: {
      ...(params.role ? { role: params.role } : {}),
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      createdAt: true,
      staffMemberships: { select: { role: true, status: true, clinic: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}

export async function setUserStatus(userId: string, accountStatus: "ACTIVE" | "SUSPENDED" | "DEACTIVATED") {
  const actor = await getActor();
  if (!isPlatformAdmin(actor)) throw new ForbiddenError();
  if (userId === actor.userId) return { ok: false as const, message: "You cannot change your own account status." };

  const result = await prisma.user.updateMany({ where: { id: userId }, data: { accountStatus } });
  if (result.count === 0) return { ok: false as const, message: "User not found." };
  // Suspending an account signs it out everywhere.
  if (accountStatus !== "ACTIVE") await prisma.session.deleteMany({ where: { userId } });

  await audit({
    actorId: actor.userId,
    action: "USER_STATUS_CHANGED",
    entityType: "User",
    entityId: userId,
    details: { accountStatus },
  });
  return { ok: true as const };
}

const auditSelect = {
  id: true,
  action: true,
  entityType: true,
  entityId: true,
  outcome: true,
  details: true,
  ipAddress: true,
  createdAt: true,
  actor: { select: { name: true, email: true } },
  clinic: { select: { name: true } },
} as const;

export async function listPlatformAudit(params: { action?: string; outcome?: "SUCCESS" | "DENIED" | "FAILED"; take?: number }) {
  const actor = await getActor();
  if (!canViewPlatformAudit(actor)) notFound();
  return prisma.auditLog.findMany({
    where: {
      ...(params.action ? { action: params.action } : {}),
      ...(params.outcome ? { outcome: params.outcome } : {}),
    },
    select: auditSelect,
    orderBy: { createdAt: "desc" },
    take: params.take ?? 200,
  });
}

export async function listClinicAudit(clinicId: string, take = 200) {
  const actor = await getActor();
  if (!canViewClinicAudit(actor, clinicId)) notFound();
  return prisma.auditLog.findMany({
    where: { clinicId },
    select: auditSelect,
    orderBy: { createdAt: "desc" },
    take,
  });
}
