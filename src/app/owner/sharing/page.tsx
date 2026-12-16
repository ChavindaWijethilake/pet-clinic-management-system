import type { Metadata } from "next";
import { listMyConsents } from "@/server/dal/consents";
import { listMyPets } from "@/server/dal/pets";
import { searchPublicClinics } from "@/server/dal/clinics";
import { Badge, Button, Card, CardTitle, EmptyState, PageHeader, Table, Td, Th } from "@/components/ui";
import { STATUS_TONE, formatDate, label } from "@/lib/format";
import { GrantConsentForm } from "./grant-form";
import { withdrawConsentAction } from "./actions";
import { tomorrowInSriLanka } from "@/lib/scheduling";

export const metadata: Metadata = { title: "Record sharing" };

export default async function SharingPage({ searchParams }: PageProps<"/owner/sharing">) {
  const { pet } = await searchParams;
  const [consents, pets, clinics] = await Promise.all([listMyConsents(), listMyPets(), searchPublicClinics({})]);

  return (
    <>
      <PageHeader
        title="Record sharing"
        description="Each clinic sees only the records it wrote. Share your pet's history with another clinic here, for example when visiting a new vet."
      />

      <Card className="mb-6">
        <CardTitle>Share a pet&apos;s records</CardTitle>
        {pets.length === 0 ? (
          <p className="text-sm text-muted">Add a pet first.</p>
        ) : (
          <GrantConsentForm
            pets={pets.map((p) => ({ id: p.id, name: p.name }))}
            clinics={clinics.map((c) => ({ id: c.id, name: c.name, city: c.city }))}
            defaultPetId={typeof pet === "string" ? pet : undefined}
            minExpiry={tomorrowInSriLanka()}
          />
        )}
      </Card>

      <h2 className="mb-3 text-lg font-semibold">Sharing history</h2>
      {consents.length === 0 ? (
        <EmptyState title="You have not shared any records" />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Pet</Th>
              <Th>Clinic</Th>
              <Th>Scope</Th>
              <Th>Granted</Th>
              <Th>Status</Th>
              <Th />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {consents.map((c) => (
              <tr key={c.id}>
                <Td>{c.pet.name}</Td>
                <Td>{c.clinic.name}</Td>
                <Td>{label(c.scope)}</Td>
                <Td>
                  {formatDate(c.grantedAt)}
                  {c.expiresAt && <span className="block text-xs text-muted">Until {formatDate(c.expiresAt)}</span>}
                  {c.withdrawnAt && (
                    <span className="block text-xs text-muted">Withdrawn {formatDate(c.withdrawnAt)}</span>
                  )}
                </Td>
                <Td>
                  <Badge tone={STATUS_TONE[c.displayStatus]}>{label(c.displayStatus)}</Badge>
                </Td>
                <Td>
                  {c.status === "ACTIVE" && (
                    <form action={withdrawConsentAction}>
                      <input type="hidden" name="consentId" value={c.id} />
                      <Button type="submit" variant="outline" className="text-xs">
                        Withdraw
                      </Button>
                    </form>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}
