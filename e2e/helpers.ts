import { expect, type Page } from "@playwright/test";

/** Development-only password of the seeded demo accounts. */
export const DEMO_PASSWORD = "DemoPass123";

/** Seed ids follow a fixed pattern: group 1 = clinics, 2 = users, 3 = pets. */
export const seedId = (group: number, n: number) =>
  `00000000-0000-4000-800${group}-${String(n).padStart(12, "0")}`;

export const CLINIC = { kandy: seedId(1, 1), katugastota: seedId(1, 2) };
export const PET = { max: seedId(3, 1), milo: seedId(3, 3) };

async function submitLogin(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

/**
 * Logs in through the form. Sign-in is limited to 5 attempts a minute per IP,
 * so when a long run reaches the limit the helper waits for the window to pass once.
 */
export async function logIn(page: Page, email: string, password = DEMO_PASSWORD) {
  await submitLogin(page, email, password);
  const limited = page.getByText("Too many attempts");
  await Promise.race([
    page.waitForURL((url) => !url.pathname.startsWith("/login")),
    limited.waitFor(),
  ]);
  if (await limited.isVisible()) {
    await page.waitForTimeout(61_000);
    await submitLogin(page, email, password);
  }
  await expect(page).not.toHaveURL(/\/login/);
}

export async function logOut(page: Page) {
  await page.context().clearCookies();
}
