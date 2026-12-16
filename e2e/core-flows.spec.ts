import { expect, test } from "@playwright/test";
import { logIn, logOut } from "./helpers";

test.describe.configure({ mode: "serial" });

test("visitors can browse clinics and the map without an account", async ({ page }) => {
  await page.goto("/clinics");
  await expect(page.getByRole("link", { name: /Kandy Veterinary Care Centre/ }).first()).toBeVisible();
  await page.goto("/clinics/map");
  await expect(page.locator(".leaflet-container")).toBeVisible();
  await expect(page.getByText("OpenStreetMap").first()).toBeVisible();
});

test("protected pages send visitors to the login page", async ({ page }) => {
  await page.goto("/owner/pets");
  await expect(page).toHaveURL(/\/login\?next=%2Fowner%2Fpets/);
});

test("a new pet owner can register and add a pet", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Full name").fill("E2E Test Owner");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("Password123");
  await page.getByLabel("Confirm password").fill("Password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/owner/);

  await page.goto("/owner/pets/new");
  // A validation error must not clear the choices already made.
  await page.getByLabel("Species").selectOption("DOG");
  await page.getByRole("button", { name: "Add pet" }).click();
  await expect(page.getByText("Pet name is required")).toBeVisible();
  await expect(page.getByLabel("Species")).toHaveValue("DOG");

  await page.getByLabel("Name").fill("Rocky");
  await page.getByRole("button", { name: /Save|Add pet/ }).click();
  await expect(page.getByRole("heading", { name: "Rocky" })).toBeVisible();
  await logOut(page);
});

test("an owner books an appointment and the clinic vet confirms it", async ({ page }) => {
  await logIn(page, "owner2@example.com");
  await page.goto("/owner/appointments/new");
  await page.getByLabel("Pet").selectOption({ label: "Bruno" });
  await page.getByLabel("Clinic").selectOption({ label: "Katugastota Pet Care Clinic (Katugastota)" });

  // Pick the first free slot over the next week.
  const dateInput = page.getByLabel("Date");
  let booked = false;
  for (let i = 1; i <= 7 && !booked; i++) {
    const d = new Date(Date.now() + 330 * 60_000 + i * 86_400_000).toISOString().slice(0, 10);
    await dateInput.fill(d);
    await expect(page.getByText("Loading available times")).toHaveCount(0);
    const slots = page.locator('label:has(input[name="slot"])');
    if ((await slots.count()) > 0) {
      await slots.first().click();
      booked = true;
    }
  }
  expect(booked).toBe(true);
  await page.getByLabel("Reason for visit").fill("E2E booking test");
  await page.getByRole("button", { name: "Request appointment" }).click();
  await expect(page.getByText("Your request has been sent")).toBeVisible();
  const appointmentId = page.url().split("/").pop()!.split("?")[0];
  await logOut(page);

  await logIn(page, "vet2@example.com");
  await page.goto(`/clinic/00000000-0000-4000-8001-000000000002/appointments/${appointmentId}`);
  await expect(page.getByText("E2E booking test")).toBeVisible();
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(page.getByText("Confirmed").first()).toBeVisible();
  await logOut(page);
});

test("the platform administrator cannot open clinical records", async ({ page }) => {
  await logIn(page, "admin@example.com");
  await expect(page).toHaveURL(/\/admin/);
  const response = await page.goto(
    "/clinic/00000000-0000-4000-8001-000000000001/patients/00000000-0000-4000-8003-000000000001",
  );
  expect(response?.status()).toBe(404);
  await expect(page.getByText("Annual health examination")).toHaveCount(0);
});
