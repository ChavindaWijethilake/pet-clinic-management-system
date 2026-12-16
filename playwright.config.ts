import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests against the running app with the demo seed loaded
 * (`npm run db:seed`). Start the app first with `npm run dev`, or let
 * Playwright start it.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1, // sign-in is rate limited per IP, so tests run one after another
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
