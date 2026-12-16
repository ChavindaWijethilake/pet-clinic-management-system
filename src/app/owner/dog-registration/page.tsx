import type { Metadata } from "next";
import Link from "next/link";
import { getDogRegistrationData, listMyPets } from "@/server/dal/pets";
import { CircleAlert, CircleCheck, CircleDashed, Dog } from "lucide-react";
import { Alert, Badge, ButtonLink, Card, CardTitle, EmptyState, PageHeader } from "@/components/ui";
import { buildDogChecklist, checklistProgress } from "@/lib/dog-registration";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: "Dog registration help" };

export default async function DogRegistrationPage({ searchParams }: PageProps<"/owner/dog-registration">) {
  const { pet: selectedId } = await searchParams;
  const dogs = (await listMyPets()).filter((p) => p.species === "DOG");
  const dogId = typeof selectedId === "string" && dogs.some((d) => d.id === selectedId) ? selectedId : dogs[0]?.id;
  const { owner, dog } = await getDogRegistrationData(dogId);

  const items =
    dog && owner
      ? buildDogChecklist({
          owner,
          dog,
          rabies: dog.vaccinations.map((v) => ({ administeredOn: v.administeredOn, nextDueOn: v.nextDueOn, clinicName: v.clinic.name })),
        })
      : [];
  const progress = checklistProgress(items);

  return (
    <>
      <PageHeader
        title="Dog registration preparation"
        description="Gather the information you are likely to need when registering your dog with your local authority."
        actions={dog ? <PrintButton /> : null}
      />
      <div className="mb-6 print:hidden">
        <Alert tone="warning">
          This is a preparation aid only. The platform is not a government registration service: it does not register
          dogs, issue certificates or registration numbers, or connect to any government system. It is informed by the
          Elimination of Rabies and Registration of Dogs Bill No. 81 of 2026, which is a Bill. Please confirm the
          current requirements with your local authority.
        </Alert>
      </div>

      {dogs.length === 0 ? (
        <EmptyState
          title="No dogs on your account"
          description="Add your dog's profile to prepare its information."
          icon={Dog}
          action={<ButtonLink href="/owner/pets/new" size="sm">Add a pet</ButtonLink>}
        />
      ) : (
        <>
          {dogs.length > 1 && (
            <nav aria-label="Choose dog" className="mb-4 flex flex-wrap gap-2 print:hidden">
              {dogs.map((d) => (
                <Link
                  key={d.id}
                  href={`/owner/dog-registration?pet=${d.id}`}
                  aria-current={d.id === dogId ? "page" : undefined}
                  className={`inline-flex h-9 items-center rounded-full px-4 text-sm font-medium ${d.id === dogId ? "bg-brand-600 text-white" : "border border-line-strong/50 bg-surface text-ink hover:bg-subtle"}`}
                >
                  {d.name}
                </Link>
              ))}
            </nav>
          )}

          {dog && (
            <Card>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="mb-0">{dog.name}</CardTitle>
                <Badge tone={progress.ready ? "success" : "warning"} icon={progress.ready ? CircleCheck : CircleDashed}>
                  {progress.ready ? "Information ready" : `${progress.complete} of ${progress.total} complete`}
                </Badge>
              </div>
              <ul className="divide-y divide-line">
                {items.map((i) => (
                  <li key={i.key} className="grid gap-1 py-3 text-sm sm:grid-cols-[16rem_1fr_auto] sm:items-start sm:gap-4">
                    <span className="font-medium text-ink">{i.label}</span>
                    <span className={i.value ? "text-ink" : "text-muted"}>
                      {i.value ?? "Not provided"}
                      {i.help && i.status !== "COMPLETE" && <span className="block text-xs text-muted print:hidden">{i.help}</span>}
                    </span>
                    <Badge
                      tone={i.status === "COMPLETE" ? "success" : i.status === "ATTENTION" ? "danger" : "warning"}
                      icon={i.status === "COMPLETE" ? CircleCheck : i.status === "ATTENTION" ? CircleAlert : CircleDashed}
                    >
                      {i.status === "COMPLETE" ? "Complete" : i.status === "ATTENTION" ? "Needs attention" : "Missing"}
                    </Badge>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted print:hidden">
                Update missing details on the{" "}
                <Link href={`/owner/pets/${dog.id}/edit`} className="text-brand-700 hover:underline">
                  pet&apos;s profile
                </Link>{" "}
                or your{" "}
                <Link href="/account" className="text-brand-700 hover:underline">
                  account
                </Link>
                . Vaccination records are added by the clinic.
              </p>
              <p className="mt-4 hidden text-xs text-muted print:block">
                Prepared using the Pet Clinic Management System. Not an official registration document.
              </p>
            </Card>
          )}
        </>
      )}
    </>
  );
}
