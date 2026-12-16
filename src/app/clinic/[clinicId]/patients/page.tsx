import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listClinicPatients } from "@/server/dal/health-records";
import { Button, EmptyState, Input, PageHeader, Table, Td, Th } from "@/components/ui";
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
      <form className="mb-4 flex gap-2" role="search">
        <label htmlFor="q" className="sr-only">
          Search
        </label>
        <Input id="q" name="q" defaultValue={search} placeholder="Pet name, owner name or microchip" className="max-w-sm" />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>
      {patients.length === 0 ? (
        <EmptyState title={search ? "No matching patients" : "No patients yet"} />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Pet</Th>
              <Th>Species / breed</Th>
              <Th>Owner</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {patients.map((p) => (
              <tr key={p.id}>
                <Td>
                  <Link href={`/clinic/${clinicId}/patients/${p.id}`} className="font-medium text-brand-700 hover:underline">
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
