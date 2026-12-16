import { expect, test } from "@playwright/test";
import { CLINIC, PET, logIn, logOut, seedId } from "./helpers";

test.describe.configure({ mode: "serial" });
test.setTimeout(150_000); // allows for one wait on the sign-in rate limit

test("SEC-01 API endpoints reject requests without a session or secret", async ({ request }) => {
  const slots = await request.get(`/api/clinics/${CLINIC.kandy}/slots?date=2030-01-07`);
  expect(slots.status()).toBe(401);

  const cron = await request.get("/api/cron/vaccination-reminders");
  expect(cron.status()).toBe(401);
  const wrongSecret = await request.get("/api/cron/vaccination-reminders", {
    headers: { Authorization: "Bearer not-the-secret" },
  });
  expect(wrongSecret.status()).toBe(401);
});

test("SEC-08 / SEC-09 malformed API input gets a validation error with no internal details", async ({ request }) => {
  const broken = await request.post("/api/routes/calculate", {
    data: "{not json",
    headers: { "Content-Type": "application/json" },
  });
  expect(broken.status()).toBe(400);

  const injected = await request.post("/api/routes/calculate", {
    data: { from: { lat: "7.29; DROP TABLE clinic", lon: 80.63 }, clinicId: "' OR 1=1 --" },
  });
  expect(injected.status()).toBe(400);
  const body = await injected.text();
  expect(body).not.toMatch(/prisma|stack|at .*\.ts|postgres/i);
});

test("TC-02 / TC-03 registration rejects an invalid or already used email", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Someone");
  await page.getByLabel("Email address").fill("not-an-email");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("Password123");
  await page.getByLabel("Confirm password").fill("Password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter a valid email address")).toBeVisible();

  await page.getByLabel("Email address").fill("owner1@example.com");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("Password123");
  await page.getByLabel("Confirm password").fill("Password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("An account with this email address already exists")).toBeVisible();
});

test("TC-05 a wrong password is refused with a general message", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("owner1@example.com");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("WrongPassword1");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText(/Incorrect email address or password|Too many attempts/)).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("SEC-10 / TC-21 changing the pet id in the URL does not show another owner's pet", async ({ page }) => {
  await logIn(page, "owner1@example.com");
  const own = await page.goto(`/owner/pets/${PET.max}`);
  expect(own?.status()).toBe(200);
  const other = await page.goto(`/owner/pets/${PET.milo}`);
  expect(other?.status()).toBe(404);
  await expect(page.getByText("Grey tabby")).toHaveCount(0);
});

test("SEC-08 HTML typed into a pet's name is shown as text, never run", async ({ page }) => {
  await logIn(page, "owner1@example.com");
  let dialogShown = false;
  page.on("dialog", async (dialog) => {
    dialogShown = true;
    await dialog.dismiss();
  });
  const payload = `<img src=x onerror="alert(1)">`;
  await page.goto("/owner/pets/new");
  await page.getByLabel("Name").fill(payload);
  await page.getByLabel("Species").selectOption("OTHER");
  await page.getByRole("button", { name: "Add pet" }).click();
  await expect(page.getByRole("heading", { name: payload })).toBeVisible();
  expect(dialogShown).toBe(false);
  // Archive the test pet so it does not clutter the demo account.
  // Archiving asks for confirmation in a dialog first.
  const archive = page.getByRole("button", { name: "Archive this pet" });
  if (await archive.count()) {
    await archive.click();
    await page.getByRole("dialog").getByRole("button", { name: "Archive", exact: true }).click();
  }
});

test("TC-07 after logging out, protected pages are no longer available", async ({ page }) => {
  await logIn(page, "owner1@example.com");
  await page.goto("/owner");
  await page.getByRole("button", { name: /Log out/ }).first().click();
  await expect(page).toHaveURL("/");
  await page.goto("/owner/pets");
  await expect(page).toHaveURL(/\/login/);
});

test("SEC-03 / SEC-04 staff cannot reach another clinic's patients or write clinical records as an assistant", async ({ page }) => {
  await logIn(page, "vet2@example.com");
  const otherClinic = await page.goto(`/clinic/${CLINIC.kandy}/patients/${PET.max}`);
  expect(otherClinic?.status()).toBe(404);
  await logOut(page);

  await logIn(page, "assistant1@example.com");
  const write = await page.goto(`/clinic/${CLINIC.kandy}/patients/${PET.max}/consultations/new`);
  expect(write?.status()).toBe(404);
  const read = await page.goto(`/clinic/${CLINIC.kandy}/patients/${PET.max}`);
  expect(read?.status()).toBe(404);
  await logOut(page);
});

test("TC-70 / TC-73 dog-registration help shows the dog's details and says it is a preparation aid only", async ({ page }) => {
  await logIn(page, "owner1@example.com");
  await page.goto(`/owner/dog-registration?pet=${PET.max}`);
  await expect(page.getByRole("heading", { name: "Dog registration preparation" })).toBeVisible();
  await expect(page.getByText("This is a preparation aid only")).toBeVisible();
  await expect(page.getByText("Labrador Retriever")).toBeVisible();
  await expect(page.getByText("DEMO-000000001")).toBeVisible();
  // Another owner's dog is not shown, even with its id in the URL.
  await page.goto(`/owner/dog-registration?pet=${seedId(3, 4)}`);
  await expect(page.getByText("German Shepherd")).toHaveCount(0);
});
