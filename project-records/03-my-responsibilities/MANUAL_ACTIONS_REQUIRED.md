# Manual actions required

Step-by-step instructions for actions the student performs on their own machine. Commands are for a terminal opened in the project folder (`pet-clinic-management-system`). On Windows, Git Bash is assumed.

---

## A. Run the application locally (first time)

**Why:** To demonstrate the system, take screenshots and prepare for the viva.
**When:** Before taking screenshots (T-11). **Urgency:** Soon.

1. **Install Node.js 22 or later** from https://nodejs.org. Check: `node --version` prints v22 or higher.
2. **Get the code and create your `.env` file first.** The `.env` file must exist **before** `npm install`, because installing runs `prisma generate`, which fails when `DATABASE_URL` is missing (issue AUD-01; the project README currently gives these two steps in the wrong order).
   ```bash
   git clone https://github.com/ChavindaWijethilake/pet-clinic-management-system.git
   cd pet-clinic-management-system
   cp .env.example .env
   ```
3. **Install packages:** `npm install`. If npm reports blocked install scripts for `prisma`, `@prisma/engines` or `esbuild`, approve them when asked, then run `npm install` again. Expected: it finishes with "Generated Prisma Client".
   Then edit `.env`: generate a secret with `npx @better-auth/cli secret` and paste it as `BETTER_AUTH_SECRET`. Set `BETTER_AUTH_URL="http://localhost:3000"`. Set `CRON_SECRET` to any long random text. Leave the AI and email values empty for now.
4. **Start the local database** (no PostgreSQL installation needed):
   ```bash
   npm run db:dev
   ```
   Then set in `.env`:
   ```
   DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"
   SHADOW_DATABASE_URL="postgres://postgres:postgres@localhost:51215/template1?sslmode=disable"
   ```
5. **Create the tables and demonstration data:**
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
   Expected: the seed ends with "Demonstration data ready."
6. **Start the app:** `npm run dev`, then open http://localhost:3000.
7. **Confirm it worked:** log in as `owner1@example.com` with the development password printed by the seed. You should see the owner dashboard with the pets Max, Bella and Luna.

After a computer restart, start the database again with `npx prisma dev start pet-clinic` before `npm run dev`.

**Tip:** to be signed in as two people at once (e.g. owner and vet) in one browser, use `http://owner.localhost:3000` and `http://vet.localhost:3000`. Each address keeps its own login.

---

## B. Run the automated tests

**Why:** To reproduce the evidence in `05-testing-and-evidence/TEST_RESULTS.md`.
**When:** Before writing the Validation chapter. **Urgency:** Soon.

1. Add to `.env`:
   ```
   TEST_DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable&schema=pc_test"
   ```
2. Create the test tables once:
   ```bash
   DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable&schema=pc_test" npx prisma migrate deploy
   ```
3. Run:
   ```bash
   npm run lint && npm run typecheck && npm test
   npx playwright install chromium   # first time only
   npx playwright test
   ```
4. **Expected:** lint and type check print no errors; Vitest reports 112 passed; Playwright reports 14 passed. Save a screenshot of each result for the report (see `SCREENSHOTS_AND_EVIDENCE_REQUIRED.md`, E-20 and E-21).

---

## C. Supply an API key privately (only when you decide to)

**Why:** AI features and email are off until keys are configured.
**Steps:** Open your local `.env` in a text editor and set `AI_PROVIDER`, `AI_API_KEY` (and optionally `AI_MODEL`), or `RESEND_API_KEY` and `EMAIL_FROM`. Restart `npm run dev`.
**Never** paste a key into a chat, a document, an issue or a commit. `.env` is ignored by Git; check with `git status` that it does not appear.

---

## D. Check a page in the browser

When asked to confirm a page works: open it, perform the action described, and note in `05-testing-and-evidence/TEST_RESULTS.md` (manual section) the date, browser, what you did, what you expected and what happened.
