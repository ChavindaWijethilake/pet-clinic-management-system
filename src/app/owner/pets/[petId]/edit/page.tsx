import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMyPet } from "@/server/dal/pets";
import { Card, PageHeader } from "@/components/ui";
import { toDateInput } from "@/lib/format";
import { PetForm } from "../../pet-form";

export const metadata: Metadata = { title: "Edit pet" };

export default async function EditPetPage({ params }: PageProps<"/owner/pets/[petId]/edit">) {
  const { petId } = await params;
  const pet = await getMyPet(petId);
  if (!pet) notFound();

  return (
    <>
      <PageHeader eyebrow="My pets" title={`Edit ${pet.name}`} />
      <Card className="max-w-3xl p-6">
        <PetForm
          petId={pet.id}
          defaults={{
            name: pet.name,
            species: pet.species,
            breed: pet.breed ?? "",
            dateOfBirth: toDateInput(pet.dateOfBirth),
            sex: pet.sex,
            colour: pet.colour ?? "",
            weightKg: pet.weightKg?.toString() ?? "",
            microchipNumber: pet.microchipNumber ?? "",
            notes: pet.notes ?? "",
          }}
        />
      </Card>
    </>
  );
}
