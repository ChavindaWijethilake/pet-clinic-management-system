import { expect, type Page } from "@playwright/test";

/** Development-only password of the seeded demo accounts. */
export const DEMO_PASSWORD = "DemoPass123";

export async function logIn(page: Page, email: string, password = DEMO_PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

export async function logOut(page: Page) {
  await page.context().clearCookies();
}
