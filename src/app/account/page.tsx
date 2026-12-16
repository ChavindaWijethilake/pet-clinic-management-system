import type { Metadata } from "next";
import { getMyProfile } from "@/server/auth";
import { ArrowLeft, KeyRound, UserRound } from "lucide-react";
import { ButtonLink, Card, CardHeader, PageHeader } from "@/components/ui";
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
          <ArrowLeft aria-hidden="true" />
          Back to dashboard
        </ButtonLink>
      </div>
      <PageHeader eyebrow={label(profile.role)} title="Your account" description="Your name, contact number and password." />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="Profile" icon={UserRound} />
          <ProfileForm name={profile.name} email={profile.email} phoneNumber={profile.phoneNumber} />
        </Card>
        <Card>
          <CardHeader title="Password" icon={KeyRound} />
          <PasswordForm />
        </Card>
      </div>
    </main>
  );
}
