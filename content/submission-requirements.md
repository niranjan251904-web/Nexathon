# Submission Requirements — NEXATHON 2026

> **Editor's note (for organizers):** This file is the single source for the
> Submission Requirements content. Update it here — and optionally mirror the
> change in `js/config.js → SUBMISSION_REQUIREMENTS` — **without redesigning the
> website**. The section is intentionally NOT visible on the public page until
> organizers enable it (see below).

Per the official NEXATHON event document, each team's submission currently includes:

1. **Live deployed URL** — the application must be deployed and accessible.
2. **Public GitHub repository** — source code shared publicly.
3. **2-minute demo walkthrough** — a short video walkthrough of the app.
4. **Brief write-up** — covering the technology stack used and the modules built.

## How to publish this section on the website

1. Open `js/config.js`.
2. Edit the `SUBMISSION_REQUIREMENTS.items` array if the list changes.
3. Set `SHOW_SUBMISSION_SECTION: true`.

The section then renders automatically just before the footer. No design work required.

## Current status

- [x] Content captured from the official event document
- [ ] Publish on the public site (set `SHOW_SUBMISSION_SECTION: true` when ready)