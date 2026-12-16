import type { Metadata } from "next";
import { getMyProfile } from "@/server/auth";
import { ButtonLink, Card, CardTitle, PageHeader } from "@/components/ui";
import { Logo } from "@/components/public-header";
import { label } from "@/lib/format";
import { PasswordForm, ProfileForm } from "./forms";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const profile = await getMyProfile();
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Logo />
        <ButtonLink href="/dashboard" variant="outline">
          Back to dashboard
        </ButtonLink>
      </div>
      <PageHeader title="Your account" description={label(profile.role)} />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardTitle>Profile</CardTitle>
          <ProfileForm name={profile.name} email={profile.email} phoneNumber={profile.phoneNumber} />
        </Card>
        <Card>
          <CardTitle>Password</CardTitle>
          <PasswordForm />
        </Card>
      </div>
    </main>
  );
}
