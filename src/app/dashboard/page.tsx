import { redirect } from "next/navigation";
import { getActor } from "@/server/auth";

/** Sends each user to the home page of their own area. */
export default async function DashboardRedirect() {
  const actor = await getActor();
  if (actor.platformRole === "PLATFORM_ADMIN") redirect("/admin");
  if (actor.platformRole === "CLINIC_STAFF") {
    if (actor.memberships.length === 1) redirect(`/clinic/${actor.memberships[0].clinicId}`);
    redirect("/clinic");
  }
  redirect("/owner");
}
