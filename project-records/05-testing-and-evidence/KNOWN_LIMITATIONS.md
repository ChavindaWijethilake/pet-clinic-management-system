# Known limitations

For the report's critical review (chapter 6) and the README. Each item is a real, current limitation of the system as of 16 December 2026.

| # | Limitation | Why it exists | Possible improvement |
|---|---|---|---|
| L-01 | Not deployed; all verification is in a local development environment | Hosting providers not chosen (OD-04) | Deploy and repeat the end-to-end tests |
| L-02 | Route finder covers only lat 7.25–7.36, lon 80.58–80.66 (Kandy, Katugastota, Peradeniya) and gives shortest **distance**, not travel time; start points are snapped to a road within 1.5 km | Prepared offline road graph; agreed scope | Wider extract; travel-time weights (out of scope) |
| L-03 | Road data is a saved OpenStreetMap extract and does not update automatically | Deterministic, testable data | Re-run `npm run routes:build` periodically |
| L-04 | AI assistant answers from the model with a safety prompt; it does not retrieve reference sources (RAG) | Not yet implemented (deviation, OD-05) | Add retrieval over selected sources |
| L-05 | AI features have not been evaluated with a live service | No provider/key yet (OD-02) | Live evaluation with sample questions and records |
| L-06 | AI request limit is held in server memory | Simplicity for a single-server prototype | Store usage in the database |
| L-07 | Email is only sent when a provider key is configured; otherwise logged | Provider not chosen (OD-03) | Configure provider; test delivery |
| L-08 | Vaccination reminders need an external scheduler to call the reminder endpoint daily | Hosting-agnostic design | Configure the host's scheduled jobs |
| L-09 | Editing a consultation overwrites it; earlier text is not kept | Simpler data model | Version history (OD-06) |
| L-10 | Staff accounts are created with a temporary password set by the clinic administrator; no email invitation or forced password change | Simple onboarding | Invitation link; force change on first login |
| L-11 | Appointment rules are fixed for all clinics (30-minute default slots per clinic setting, 2-hour change cut-off, 60-day window) | Defaults chosen during the build | Per-clinic configuration |
| L-12 | No integration with existing clinic software; records exist only in this system | Agreed scope | Out of scope |
| L-13 | Dog registration is a preparation checklist only; it does not register dogs and is based on a Bill, not an Act | Legal status and scope | Update if the Bill is enacted |
| L-14 | Usability, accessibility, cross-browser, device and performance testing not yet done | Time; usability needs approval | Planned for M6 |
| L-15 | Login rate limiting is per IP address and in memory | Library default | Configure trusted proxy header and shared storage at deployment |
