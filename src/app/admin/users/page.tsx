import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getActor } from "@/server/auth";
import { listUsers, setUserStatus } from "@/server/dal/admin";
import { Badge, Button, Input, PageHeader, Select, Table, Td, Th } from "@/components/ui";
import { STATUS_TONE, formatDate, label } from "@/lib/format";

export const metadata: Metadata = { title: "Users" };

async function setStatusAction(formData: FormData) {
  "use server";
  const parsed = z
    .object({ userId: z.uuid(), accountStatus: z.enum(["ACTIVE", "SUSPENDED", "DEACTIVATED"]) })
    .safeParse({ userId: formData.get("userId"), accountStatus: formData.get("accountStatus") });
  if (!parsed.success) return;
  await setUserStatus(parsed.data.userId, parsed.data.accountStatus);
  revalidatePath("/admin/users");
}

const ROLES = ["PET_OWNER", "CLINIC_STAFF", "PLATFORM_ADMIN"] as const;

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const role = ROLES.find((r) => r === sp.role);
  const [actor, users] = await Promise.all([getActor(), listUsers({ q, role })]);

  return (
    <>
      <PageHeader title="Users" description="Account status only. Pet and health information is not shown here." />
      <form className="mb-4 flex flex-wrap items-end gap-2" role="search">
        <label htmlFor="q" className="sr-only">
          Search
        </label>
        <Input id="q" name="q" defaultValue={q} placeholder="Name or email" className="max-w-xs" />
        <label htmlFor="role" className="sr-only">
          Role
        </label>
        <Select id="role" name="role" defaultValue={role ?? ""} className="max-w-xs">
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {label(r)}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>
      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Role</Th>
            <Th>Clinics</Th>
            <Th>Joined</Th>
            <Th>Status</Th>
            <Th />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((u) => (
            <tr key={u.id}>
              <Td>
                {u.name}
                <span className="block text-xs text-muted">{u.email}</span>
              </Td>
              <Td>{label(u.role)}</Td>
              <Td className="text-xs">
                {u.staffMemberships.map((m) => `${m.clinic.name} (${label(m.role)})`).join(", ") || "—"}
              </Td>
              <Td>{formatDate(u.createdAt)}</Td>
              <Td>
                <Badge tone={STATUS_TONE[u.accountStatus]}>{label(u.accountStatus)}</Badge>
              </Td>
              <Td>
                {u.id !== actor.userId && (
                  <form action={setStatusAction}>
                    <input type="hidden" name="userId" value={u.id} />
                    {u.accountStatus === "ACTIVE" ? (
                      <Button type="submit" name="accountStatus" value="SUSPENDED" variant="ghost" className="text-xs">
                        Suspend
                      </Button>
                    ) : (
                      <Button type="submit" name="accountStatus" value="ACTIVE" variant="outline" className="text-xs">
                        Reactivate
                      </Button>
                    )}
                  </form>
                )}
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
