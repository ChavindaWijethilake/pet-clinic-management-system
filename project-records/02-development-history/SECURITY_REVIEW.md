# Security review

Static review on 16 December 2026 (`main` at `ba8ad5f`), against OWASP authorisation principles (least privilege, deny by default, check every request) and the project's `# SECURITY AND PRIVACY.txt`. Automated security tests SEC-01..10 passed on the collaborator's machine (`TESTING_HISTORY.md`). No independent penetration test has been carried out.

## Controls in place

| Control | Where | Evidence |
|---|---|---|
| Password hashing (scrypt), database sessions, HTTP-only cookie | Better Auth, `src/server/auth.ts` | Library behaviour; login tests |
| Sign-in / sign-up rate limit (5 per minute per IP) | `auth.ts` `rateLimit` | Observed during E2E runs |
| Inactive accounts cannot obtain a session; no account enumeration via status message | `auth.ts` `databaseHooks`, `(auth)/actions.ts` | BUG-001 regression test |
| Role cannot be chosen at sign-up | `additionalFields` `input: false` | Code review |
| Every read/write authorised in the data access layer | `src/server/dal/*`, `permissions.ts` | SEC-02..07, SEC-10 |
| Not-found for forbidden reads | DAL returns null / `notFound()` | SEC-10 E2E |
| Clinic separation and consent scope | `vetRecordVisibility`, `visibilityFor` | TC-49..55 |
| Admins and assistants never see clinical records | `permissions.ts` | SEC-04, unit tests |
| Input validation (Zod) on every Server Action and route handler | `src/lib/validation.ts`, action files | TC-22, TC-42, TC-45, SEC-08 |
| Output escaping (React); no raw HTML injection | No `dangerouslySetInnerHTML` | SEC-08 E2E |
| Append-only audit log; undeletable consents (database triggers) | Init migration | Integration tests |
| Generic error pages; no stack traces | `src/app/error.tsx`, route handlers | SEC-09 E2E |
| Secrets only in environment variables; `.env` ignored | `.gitignore`, `.env.example` | Git check |
| AI: server-side key; summary prompt without owner/pet identity; per-user limit; output not stored | `src/server/ai/*` | TC-61, TC-62 |
| Reminder endpoint protected by a bearer secret with constant-time comparison | `/api/cron/vaccination-reminders` | SEC-01 E2E |

## Weaknesses and risks

| ID | Severity | Issue | Recommendation |
|---|---|---|---|
| AUD-06 | Medium | Audit log stores the client IP from `X-Forwarded-For`, which a client can set; on a host that does not overwrite it, the recorded IP is unreliable | Trust only the hosting platform's header; document; treat IP as indicative |
| ISSUE-05 | Medium | Sign-in rate limiting keys on client IP and is held in memory; behaviour behind a proxy must be configured | Configure trusted IP header and shared storage at deployment |
| AUD-04 | Medium | No password reset; temporary staff passwords are never forced to change | Reset flow and forced change on first login |
| AUD-08 | Low | Duplicate active consents possible under a race | Database constraint |
| AUD-11 | Low | Free-text cancellation reason is emailed | Guidance or omit from email |
| ISSUE-07 | Low | Clinic admin can add any existing staff account to their clinic, including themselves as a vet | Confirm acceptable |
| — | Info | No email verification at registration | Acceptable for prototype; note as limitation |
| — | Info | No security headers beyond framework defaults (e.g. Content-Security-Policy) | Consider before deployment |

None of these allows one user to read another user's or another clinic's records in the reviewed code paths.
