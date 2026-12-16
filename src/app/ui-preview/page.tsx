import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bell, CalendarDays, CalendarPlus, FilePlus2, House, PawPrint, Search, Share2, Stethoscope, Syringe } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";
import {
  Alert,
  Badge,
  ButtonLink,
  Card,
  CardHeader,
  DetailList,
  EmptyState,
  Field,
  FieldGroup,
  Input,
  PageHeader,
  Select,
  StatRow,
  StatusBadge,
} from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { ClinicAgenda } from "@/components/clinic-agenda";
import { AppointmentList } from "@/components/appointment-list";
import { HealthHistory } from "@/components/health-history";
import { PetIdentity } from "@/components/pet-identity";

/**
 * Component gallery for design review, available in development only.
 *
 * It shows the shared components with FICTIONAL sample data so the design can
 * be checked and photographed without a database. It is not part of the
 * product: in production builds this route returns 404, and it reads and
 * writes no data. The forms here are not connected to any action.
 */
export const metadata: Metadata = { title: "UI component gallery (development only)", robots: { index: false } };

const TODAY = "2027-01-11";
const at = (time: string) => new Date(`${TODAY}T${time}:00+05:30`);
const day = (d: string) => new Date(`${d}T00:00:00Z`);

const nav: NavItem[] = [
  { href: "/ui-preview", label: "Home", exact: true, icon: <House /> },
  { href: "/ui-preview?section=pets", label: "My pets", icon: <PawPrint /> },
  { href: "/ui-preview?section=appointments", label: "Appointments", icon: <CalendarDays /> },
  { href: "/ui-preview?section=clinics", label: "Find clinics", icon: <Search /> },
  { href: "/ui-preview?section=sharing", label: "Record sharing", icon: <Share2 /> },
  { href: "/ui-preview?section=notifications", label: "Notifications", icon: <Bell />, badge: 2 },
];

const vet = { id: "v1", name: "Dr. Sample Vet" };
const agenda = [
  { id: "a1", startsAt: at("09:00"), endsAt: at("09:30"), status: "COMPLETED", reason: "Annual vaccination", pet: { name: "Bruno", species: "DOG" }, owner: { name: "Sample Owner A" }, vet },
  { id: "a2", startsAt: at("09:30"), endsAt: at("10:00"), status: "CONFIRMED", reason: "Limping on the front left leg since Sunday", pet: { name: "Milo", species: "CAT" }, owner: { name: "Sample Owner B" }, vet },
  { id: "a3", startsAt: at("10:30"), endsAt: at("11:00"), status: "PENDING", reason: "Skin irritation", pet: { name: "Pixie", species: "RABBIT" }, owner: { name: "Sample Owner C" }, vet: null },
  { id: "a4", startsAt: at("11:00"), endsAt: at("11:30"), status: "NO_SHOW", reason: "Nail trim", pet: { name: "Kiki", species: "BIRD" }, owner: { name: "Sample Owner D" }, vet },
  { id: "a5", startsAt: at("14:00"), endsAt: at("14:30"), status: "CANCELLED", reason: "Check-up", pet: { name: "Rocky", species: "OTHER" }, owner: { name: "Sample Owner E" }, vet: null },
];

const clinicA = { name: "Sample Clinic One" };
const clinicB = { name: "Sample Clinic Two" };
const consultations = [
  {
    id: "c1",
    consultationDate: day("2026-11-20"),
    presentingComplaint: "Limping on the front left leg after a fall.",
    observations: "Mild swelling at the carpus, no fracture felt on palpation.",
    assessment: "Soft-tissue sprain.",
    treatment: "Rest and a cold compress.",
    medicationNotes: "Anti-inflammatory for five days (sample text).",
    followUpNotes: "Re-check in one week if still limping.",
    weightKg: 28.4,
    temperatureC: 38.6,
    clinicId: "home",
    clinic: clinicA,
    vet: { name: "Dr. Sample Vet" },
  },
  {
    id: "c2",
    consultationDate: day("2026-06-02"),
    presentingComplaint: "Itchy ears.",
    observations: null,
    assessment: "Mild otitis externa.",
    treatment: "Ear cleaning.",
    medicationNotes: null,
    followUpNotes: null,
    weightKg: null,
    temperatureC: null,
    clinicId: "other",
    clinic: clinicB,
    vet: { name: "Dr. Other Vet" },
  },
];
const vaccinations = [
  { id: "v1", vaccineName: "Rabies", administeredOn: day("2026-01-05"), batchNumber: "SAMPLE-01", dosage: "1 ml", nextDueOn: day("2027-01-05"), notes: null, clinicId: "home", clinic: clinicA, administeredBy: { name: "Dr. Sample Vet" } },
  { id: "v2", vaccineName: "DHPPi", administeredOn: day("2026-02-01"), batchNumber: null, dosage: null, nextDueOn: day("2027-02-01"), notes: null, clinicId: "other", clinic: clinicB, administeredBy: { name: "Dr. Other Vet" } },
];

export default function UiPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <AppShell nav={nav} user={{ name: "Sample Owner", email: "owner@example.com" }} context="Pet owner">
      <Alert tone="warning">
        Development-only component gallery with fictional sample data. Nothing here reads or changes real records.
      </Alert>

      <section aria-labelledby="g-dashboard" className="mt-8">
        <h2 id="g-dashboard" className="sr-only">Dashboard pieces</h2>
        <PageHeader
          title="Welcome, Sample"
          description="What's coming up for your pets, and anything that needs you."
          actions={
            <ButtonLink href="#">
              <CalendarPlus aria-hidden="true" />
              Book appointment
            </ButtonLink>
          }
        />
        <StatRow
          items={[
            { label: "Pets", value: 3 },
            { label: "Upcoming visits", value: 2 },
            { label: "Vaccinations due (30 days)", value: 1, tone: "attention", hint: "1 overdue" },
            { label: "Unread notifications", value: 2, tone: "attention" },
          ]}
        />
        <Card>
          <CardHeader title="Upcoming appointments" icon={CalendarDays} />
          <AppointmentList
            hrefFor={() => "#"}
            rows={[
              { id: "u1", startsAt: at("09:30"), status: "CONFIRMED", pet: { name: "Bruno", species: "DOG" }, clinic: clinicA },
              { id: "u2", startsAt: new Date("2027-01-20T15:00:00+05:30"), status: "PENDING", pet: { name: "Milo", species: "CAT" }, clinic: clinicB },
            ]}
          />
        </Card>
      </section>

      <section aria-labelledby="g-agenda" className="mt-10">
        <h2 id="g-agenda" className="mb-3 text-[0.9375rem] font-semibold">Clinic day agenda</h2>
        <ClinicAgenda items={agenda} hrefFor={() => "#"} highlightVetId="v1" />
      </section>

      <section aria-labelledby="g-pet" className="mt-10">
        <h2 id="g-pet" className="sr-only">Patient record</h2>
        <PetIdentity
          pet={{ name: "Bruno", species: "DOG", breed: "Labrador Retriever", sex: "MALE", dateOfBirth: day("2022-03-14") }}
          eyebrow="Patient record"
          actions={
            <>
              <ButtonLink href="#">
                <FilePlus2 aria-hidden="true" />
                Add consultation
              </ButtonLink>
              <ButtonLink href="#" variant="outline">
                <Syringe aria-hidden="true" />
                Record vaccination
              </ButtonLink>
            </>
          }
        />
        <Card className="mb-6">
          <DetailList
            columns={4}
            items={[
              { label: "Owner", value: "Sample Owner" },
              { label: "Owner phone", value: "+94 70 000 0000" },
              { label: "Weight (from profile)", value: "28 kg" },
              { label: "Microchip", value: "DEMO-000000001" },
            ]}
          />
        </Card>
        <div className="mb-6">
          <Alert tone="warning">
            Shared by the owner: the full health history from other clinics. Records marked &ldquo;Shared record&rdquo;
            were written elsewhere. Viewing is logged.
          </Alert>
        </div>
        <HealthHistory consultations={consultations} vaccinations={vaccinations} homeClinicId="home" today={TODAY} editHref={(id) => (id === "c1" ? "#" : null)} />
      </section>

      <section aria-labelledby="g-states" className="mt-10 grid gap-6 lg:grid-cols-2">
        <h2 id="g-states" className="sr-only">States and controls</h2>
        <Card>
          <CardHeader title="Status badges" icon={Stethoscope} description="Icon and text, never colour alone." />
          <div className="flex flex-wrap gap-2">
            {["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW", "ACTIVE", "WITHDRAWN", "EXPIRED", "SUSPENDED", "DENIED"].map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
            <Badge tone="warning" icon={Share2}>Shared record</Badge>
          </div>
          <div className="mt-5 space-y-3">
            <Alert>Information message.</Alert>
            <Alert tone="success">Pet profile created successfully.</Alert>
            <Alert tone="danger">The appointment could not be booked. Please choose another time.</Alert>
          </div>
        </Card>
        <Card>
          <CardHeader title="Form and confirmation" icon={Share2} />
          <form className="space-y-5">
            <FieldGroup step={1} legend="Pet and clinic">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Pet" htmlFor="g-pet" required>
                  <Select id="g-pet" defaultValue="b">
                    <option value="b">Bruno</option>
                  </Select>
                </Field>
                <Field label="Weight (kg)" htmlFor="g-weight" error="Enter a number greater than 0.">
                  <Input id="g-weight" defaultValue="-2" aria-invalid aria-describedby="g-weight-error" />
                </Field>
              </div>
            </FieldGroup>
            <ConfirmButton
              label="Withdraw sharing"
              title="Stop sharing Bruno's records with Sample Clinic Two?"
              description="Vets at Sample Clinic Two will no longer see records written by other clinics."
              confirmLabel="Withdraw sharing"
              cancelLabel="Keep sharing"
            />
          </form>
          <div className="mt-6">
            <EmptyState compact icon={CalendarDays} title="No upcoming appointments" action={<ButtonLink href="#" size="sm">Book an appointment</ButtonLink>} />
          </div>
        </Card>
      </section>
    </AppShell>
  );
}
