# My tasks

Actions only the student can do. Ordered by urgency. Tick the box and add the date when done.

Urgency: **Urgent** = blocks other work or affects the interim report; **Soon** = before the interim report (22 Jan 2027); **Later** = before the final submission (19 Mar 2027).

---

### T-01 Supply the technical audit report — Urgent
- **Why:** The record-keeping instructions refer to it, but it is not on the development machine, so it has not been reviewed or preserved.
- **Steps:** The file is expected to be called `Pasted markdown(2).md`. Put it in `project-records/04-academic-report/reference-material/` (keep its original file name), or send it for adding.
- **Done when:** The file is in that folder and `HANDOVER.md` no longer lists it as missing.
- [ ] Done (date: )

### T-02 Decide commit authorship (OD-01) — Urgent
- **Why:** Every commit in the repository so far is authored by `nandun-de-silva`. For an individual assessed project, the history should reflect how the work was done, and you must be able to explain it.
- **Steps:** Decide whether future commits come from your own GitHub account. If so, on your machine run `git config user.name "Your Name"` and `git config user.email "your-github-email"` inside the project folder. Consider mentioning the collaboration arrangement to your supervisor.
- **Done when:** The decision is recorded in `02-development-history/TECHNICAL_DECISIONS.md`.
- [ ] Done (date: )

### T-03 Confirm your cover-page details — Soon
- **Why:** The interim template asks three Yes/No questions, which only you can answer truthfully.
- **Steps:** Answer: (1) Did you discuss and agree the viability of your project idea with your supervisor? (2) Did you submit a draft of your proposal to your supervisor? (3) Did you receive feedback on any submitted draft? Also confirm your full name as it should appear.
- **Done when:** Answers are written into `04-academic-report/REPORT_DRAFT.md` (cover page section).
- [ ] Done (date: )

### T-04 Confirm spellings — Soon
- **Why:** The proposal and the interim guide disagree.
- **Steps:** Confirm (a) the supervisor's surname: "Ekanayake" or "Ekenayake"; (b) the case-study clinic's exact name: "Animal Clinic & Surgery" (the abstract says "Anima").
- **Done when:** Recorded in `01-project-baseline/PROJECT_OVERVIEW.md`.
- [ ] Done (date: )

### T-05 Record your case-study fact-finding evidence — Urgent
- **Why:** The report's Analysis chapter needs fact-finding (interview, observation, document inspection). The proposal mentions an "initial visit and discussion" with Animal Clinic & Surgery, and says the clinic's name is used with permission. The report must not describe this visit or any permission unless you have notes or evidence.
- **Steps:** Write down, from your own notes: the date of the visit, who you spoke to (role only is fine), what you observed, what they said about their current process, and how permission to use the clinic's name was given. Save as `project-records/04-academic-report/reference-material/case-study-visit-notes.md`. Do not include any client or patient data.
- **Done when:** The notes file exists. If there were no notes or permission, say so: the report will then describe the case study as public-information only.
- [ ] Done (date: )

### T-06 Confirm the build-time decisions (OD-07) — Soon
- **Why:** Several rules were chosen as defaults during the build (appointment rules, consent scopes, staff onboarding, role model). The report must present them as your decisions, and you must be able to justify them.
- **Steps:** Read TD-04 to TD-12 in `02-development-history/TECHNICAL_DECISIONS.md`. Mark each as confirmed or ask for a change.
- **Done when:** Each has "Confirmed by student on <date>" or a change request.
- [ ] Done (date: )

### T-07 Discuss scope points with your supervisor — Soon
- **Why:** Two items differ from the proposal and need agreement: the AI assistant does not use retrieval (RAG) (OD-05), and email depends on a provider not yet chosen. Also ask whether an AI-use acknowledgement is required in the report, and its format.
- **Steps:** Bring `01-project-baseline/AGREED_SCOPE.md` ("Changes against the proposal") to your next supervision meeting. Record the outcome in `TECHNICAL_DECISIONS.md`.
- [ ] Done (date: )

### T-08 Supply complete versions of two specification documents — Soon
- **Why:** `# DATABASE DESIGN.txt` and `# SYSTEM WORKFLOWS.txt` are cut off (ISSUE-08).
- **Steps:** Find the original full versions and replace the files in `Chavinda/Notes/`.
- [ ] Done (date: )

### T-09 Supply the proposal's Gantt chart — Soon
- **Why:** The proposal's Figure 3 (Gantt chart) is an image that cannot be read as text; the interim report needs a work plan.
- **Steps:** Export the chart as PNG to `project-records/04-academic-report/figures/` (create the folder) or send the original file.
- [ ] Done (date: )

### T-10 Run the application yourself — Soon
- **Why:** You must be able to start, demonstrate and explain the system.
- **Steps:** Follow `MANUAL_ACTIONS_REQUIRED.md`, section A.
- [ ] Done (date: )

### T-11 Take the report screenshots — Soon
- **Steps:** Follow `SCREENSHOTS_AND_EVIDENCE_REQUIRED.md`.
- [ ] Done (date: )

### T-12 Prepare the design diagrams — Soon
- **Why:** The Design chapter needs architecture, use-case, ER, sequence, activity diagrams and wireframes. None exist yet.
- **Steps:** See `04-academic-report/FIGURES_AND_TABLES_REGISTER.md` for the list. Drafts can be generated from the code on request; you must review and understand each one.
- [ ] Done (date: )

### T-13 Choose providers (OD-02, OD-03, OD-04) — Later
- **Why:** AI, email and hosting providers are still undecided.
- **Steps:** Decide, then supply any API keys **privately** by putting them in your local `.env` file yourself. Never paste keys into chat, documents or commits.
- [ ] Done (date: )

### T-14 Plan usability testing — Later
- **Why:** NFR-03 (usability) has not been tested. Testing with people may need ethical approval or consent forms.
- **Steps:** Ask your supervisor what approval is needed. Do not run sessions until it is confirmed.
- [ ] Done (date: )

### T-15 Review and merge documentation changes — Whenever a pull request is opened
- **Steps:** Read the changes on GitHub, ask about anything unclear, then merge.
- [ ] Done (date: )
