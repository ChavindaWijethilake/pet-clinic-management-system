import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/server/db";
import type { Actor, ClinicRole, PlatformRole } from "@/server/permissions";

/**
 * Better Auth configuration.
 * - Email and password sign-in; passwords are hashed by Better Auth (scrypt).
 * - Sessions are stored in the database and referenced by an HTTP-only cookie.
 * - `role` and `accountStatus` cannot be set by the user during sign-up.
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh once a day
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "PET_OWNER", input: false },
      accountStatus: { type: "string", required: false, defaultValue: "ACTIVE", input: false },
      phoneNumber: { type: "string", required: false, input: true },
    },
  },
  advanced: {
    database: { generateId: false }, // ids come from the database defaults (UUID)
  },
  databaseHooks: {
    session: {
      create: {
        // Suspended or deactivated accounts never get a session, however sign-in is attempted.
        // This runs only after the password has been verified.
        before: async (session) => {
          const user = await prisma.user.findUnique({ where: { id: session.userId }, select: { accountStatus: true } });
          if (user?.accountStatus !== "ACTIVE") return false;
        },
      },
    },
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 5 },
    },
  },
  plugins: [nextCookies()],
});

// ---------------------------------------------------------------------------
// Session helpers used by pages, server actions and the data access layer
// ---------------------------------------------------------------------------

/** The current session, or null. Cached for the duration of one request. */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: PlatformRole;
}

/** Returns the signed-in, active user or redirects to the login page. */
export const requireUser = cache(async (): Promise<CurrentUser> => {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, accountStatus: true },
  });
  if (!user || user.accountStatus !== "ACTIVE") redirect("/login?reason=inactive");

  return { id: user.id, name: user.name, email: user.email, role: user.role };
});

/** Loads the user together with their active clinic memberships. */
export const getActor = cache(async (): Promise<Actor & { user: CurrentUser }> => {
  const user = await requireUser();
  const memberships = await prisma.clinicStaff.findMany({
    where: { userId: user.id, status: "ACTIVE", clinic: { status: { not: "SUSPENDED" } } },
    select: { clinicId: true, role: true },
  });

  const byClinic = new Map<string, ClinicRole[]>();
  for (const m of memberships) {
    byClinic.set(m.clinicId, [...(byClinic.get(m.clinicId) ?? []), m.role]);
  }

  return {
    user,
    userId: user.id,
    platformRole: user.role,
    memberships: [...byClinic].map(([clinicId, roles]) => ({ clinicId, roles })),
  };
});

/** Page guard for role-specific areas. Unauthorised users get a 404, not a hint. */
export async function requirePlatformRole(role: PlatformRole) {
  const actor = await getActor();
  if (actor.platformRole !== role) notFound();
  return actor;
}

export async function requireClinicRole(clinicId: string, ...roles: ClinicRole[]) {
  const actor = await getActor();
  const held = actor.memberships.find((m) => m.clinicId === clinicId)?.roles ?? [];
  if (!roles.some((r) => held.includes(r))) notFound();
  return actor;
}

/** Used before sign-in to refuse suspended or deactivated accounts. */
export async function findAccountStatusByEmail(email: string) {
  return prisma.user.findUnique({ where: { email }, select: { id: true, accountStatus: true } });
}

/** Profile fields the signed-in user may change about themselves. */
export async function getMyProfile() {
  const user = await requireUser();
  return prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { name: true, email: true, phoneNumber: true, role: true },
  });
}

export async function updateMyProfile(input: { name: string; phoneNumber?: string }) {
  const user = await requireUser();
  await prisma.user.update({
    where: { id: user.id },
    data: { name: input.name, phoneNumber: input.phoneNumber ?? null },
  });
}
