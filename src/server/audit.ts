import "server-only";
import { headers } from "next/headers";
import { prisma } from "@/server/db";

export type AuditAction =
  | "AUTH_LOGIN"
  | "AUTH_LOGIN_FAILED"
  | "AUTH_LOGOUT"
  | "USER_REGISTERED"
  | "USER_STATUS_CHANGED"
  | "CLINIC_CREATED"
  | "CLINIC_UPDATED"
  | "CLINIC_STATUS_CHANGED"
  | "CLINIC_HOURS_UPDATED"
  | "CLINIC_SERVICES_UPDATED"
  | "STAFF_ADDED"
  | "STAFF_UPDATED"
  | "PET_CREATED"
  | "PET_UPDATED"
  | "APPOINTMENT_CREATED"
  | "APPOINTMENT_RESCHEDULED"
  | "APPOINTMENT_STATUS_CHANGED"
  | "CONSULTATION_CREATED"
  | "CONSULTATION_UPDATED"
  | "VACCINATION_CREATED"
  | "VACCINATION_UPDATED"
  | "HEALTH_RECORD_VIEWED"
  | "SHARED_RECORD_VIEWED"
  | "CONSENT_GRANTED"
  | "CONSENT_WITHDRAWN"
  | "AI_SUMMARY_REQUESTED"
  | "ACCESS_DENIED";

export interface AuditEntry {
  actorId?: string | null;
  clinicId?: string | null;
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  outcome?: "SUCCESS" | "DENIED" | "FAILED";
  /** Identifiers and field names only. Never clinical text or passwords. */
  details?: Record<string, string | number | boolean | null | string[]>;
}

async function clientIp(): Promise<string | null> {
  try {
    const h = await headers();
    return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  } catch {
    return null; // called outside a request (e.g. seed script or scheduled job)
  }
}

/**
 * Appends an audit event. Audit failures are logged but never stop the
 * user's operation, which has already succeeded or failed on its own.
 */
export async function audit(entry: AuditEntry): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: entry.actorId ?? null,
        clinicId: entry.clinicId ?? null,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId ?? null,
        outcome: entry.outcome ?? "SUCCESS",
        details: entry.details ?? undefined,
        ipAddress: await clientIp(),
      },
    });
  } catch (error) {
    console.error("Audit log write failed", { action: entry.action, error });
  }
}
