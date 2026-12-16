import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui";
import { PetForm } from "../pet-form";

export const metadata: Metadata = { title: "Add pet" };

export default function NewPetPage() {
  return (
    <>
      <PageHeader title="Add a pet" description="Only you and clinics you book with or share records with can see these details." />
      <Card className="max-w-3xl">
        <PetForm />
      </Card>
    </>
  );
}
