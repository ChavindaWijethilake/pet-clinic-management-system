import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { CreateClinicForm } from "../forms";

export const metadata: Metadata = { title: "Register clinic" };

export default function NewClinicPage() {
  return (
    <>
      <PageHeader title="Register a clinic" description="The clinic becomes visible to pet owners as soon as it is registered." />
      <Card className="max-w-4xl">
        <CreateClinicForm />
      </Card>
    </>
  );
}
