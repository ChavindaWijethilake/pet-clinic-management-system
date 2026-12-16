import type { Metadata } from "next";
import { listMyPets } from "@/server/dal/pets";
import { searchPublicClinics } from "@/server/dal/clinics";
import { ButtonLink, Card, EmptyState, PageHeader } from "@/components/ui";
import { BookingForm } from "./booking-form";

export const metadata: Metadata = { title: "Book appointment" };

export default async function NewAppointmentPage({ searchParams }: PageProps<"/owner/appointments/new">) {
  const { pet, clinic } = await searchParams;
  const [pets, clinics] = await Promise.all([listMyPets(), searchPublicClinics({})]);

  return (
    <>
      <PageHeader
        title="Book an appointment"
        description="Choose a pet, a clinic and a free time. The clinic will confirm your request."
      />
      {pets.length === 0 ? (
        <EmptyState
          title="Add a pet first"
          description="You need at least one pet profile to book an appointment."
          action={<ButtonLink href="/owner/pets/new">Add a pet</ButtonLink>}
        />
      ) : (
        <Card className="max-w-3xl">
          <BookingForm
            pets={pets.map((p) => ({ id: p.id, name: p.name }))}
            clinics={clinics.map((c) => ({ id: c.id, name: c.name, city: c.city }))}
            defaultPetId={typeof pet === "string" ? pet : undefined}
            defaultClinicId={typeof clinic === "string" ? clinic : undefined}
          />
        </Card>
      )}
    </>
  );
}
