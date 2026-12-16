import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Search, Stethoscope } from "lucide-react";
import { listClinicPatients } from "@/server/dal/health-records";
import { Button, EmptyState, Input, PageHeader, Table, Td, Th } from "@/components/ui";
import { PetAvatar } from "@/components/pet-identity";
import { label } from "@/lib/format";

export const metadata: Metadata = { title: "Patients" };

export default async function PatientsPage({ params, searchParams }: PageProps<"/clinic/[clinicId]/patients">) {
  const { clinicId } = await params;
  const { q } = await searchParams;
  const search = typeof q === "string" ? q : undefined;
  const patients = await listClinicPatients(clinicId, search);
  if (!patients) notFound();

  return (
    <>
      <PageHeader
        title="Patients and records"
        description="Pets booked at this clinic, or whose owners have shared their records with this clinic."
      />
      <form className="mb-4 flex max-w-lg gap-2" role="search">
        <label htmlFor="q" className="sr-only">
          Search patients
        </label>
        <div className="relative flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input id="q" name="q" defaultValue={search} placeholder="Pet name, owner name or microchip" className="pl-9" />
        </div>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>
      {patients.length === 0 ? (
        <EmptyState icon={Stethoscope} title={search ? "No matching patients" : "No patients yet"} />
      ) : (
        <Table caption="Patients">
          <thead>
            <tr>
              <Th>Patient</Th>
              <Th>Species / breed</Th>
              <Th>Owner</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {patients.map((p) => (
              <tr key={p.id} className="hover:bg-subtle">
                <Td>
                  <Link href={`/clinic/${clinicId}/patients/${p.id}`} className="flex items-center gap-3 font-medium text-brand-700 hover:underline">
                    <PetAvatar species={p.species} size="sm" />
                    {p.name}
                  </Link>
                </Td>
                <Td>
                  {label(p.species)}
                  {p.breed ? ` · ${p.breed}` : ""}
                </Td>
                <Td>{p.owner.name}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
