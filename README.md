# G19 — Smart To-Do

**[Open the published calendar](https://g19-gjendem.vercel.app/)**

A personal calendar for keeping track of work, school, family and everyday tasks. The app works in PC and mobile browsers, with Norwegian Bokmål controls. No account or installation is needed to use the published version.

Solo project in **IBE160 Programming with AI**, Molde University College, autumn 2026. Student: **Matthew Ryan Gjendem** · Group: **G19 — Ctrl+AI**. Developed using BMAD and AI-assisted programming.

## What you can do

- Plan tasks in month, week and daily timetable views, with optional dates, descriptions and same-day start/end times.
- Create, edit, complete and reopen tasks; review past unfinished tasks and see upcoming activities.
- Repeat tasks daily, weekly, fortnightly or monthly, and search titles and descriptions.
- Create and filter categories, change their names/colours, and personalise backgrounds with colours or images.
- See Norwegian holidays and warnings when unfinished tasks overlap.
- Download a manual backup and restore it by explicitly replacing the saved calendar.

Month is the default view. Choose **Måned / Uke** to switch. Desktop week view has seven aligned day columns; mobile shows day agendas vertically. See the [app guide](app/README.md) for detailed behaviour and limits.

## Start the app locally

Requirements: **Node.js** (verified with 24.22.3) and a recent **Microsoft Edge or Google Chrome** browser.

1. Download this repository and extract it, or clone it with Git. Open the project folder in VS Code.
2. Open a terminal in the repository root, where this README is located, and run:

   ```powershell
   node --version
   node app/server.mjs
   ```

3. Open **[http://localhost:5173/](http://localhost:5173/)**. Keep the terminal running; press **Ctrl+C** to stop the server.

No `npm install`, database, environment variables or API keys are required for the current app. If port 5173 is occupied, check whether the calendar is already running before starting another instance. If the page cannot be reached, check that the server is running.

## Run tests

From the repository root, run all unit tests with Node.js:

```powershell
node --test app/*.test.mjs
```

These test dates/times, conflicts, storage failures, categories, recurrence, search, appearance and backup recovery.

Browser tests additionally need **Playwright and Microsoft Edge**, plus the local server running in another terminal. The [app guide](app/README.md) explains the test-tool setup and individual checks. For example, with Playwright already installed:

```powershell
# Replace this example with your Playwright installation's absolute path.
$env:PLAYWRIGHT_MODULE = 'C:/path/to/test-tools/node_modules/playwright'
node app/week-check.mjs
```

Browser checks use fictional data in isolated profiles. They do not use your saved calendar. Screenshots and other generated test results are ignored by Git.

**Latest verification, 6 December 2026:** After the [small code cleanup](_bmad-output/implementation-artifacts/spec-cautious-calendar-cleanup.md), all 57 unit tests, week and timetable browser checks, and the ten-task calendar check passed locally at the documented PC/mobile widths. Earlier the same day, the [ten-task check also passed on the published app](_bmad-output/implementation-artifacts/epic-5-calendar-acceptance.md). See [Epic 11 evidence](_bmad-output/implementation-artifacts/spec-11-week-overview.md) for the broader 5 December checks. These are automated checks, not external user trials.

## Storage and limitations

**Tasks and settings are saved in the current browser profile and site address.** They are not stored on GitHub or synchronised between devices. Localhost and the published site have separate data. Clearing site data can remove the calendar; private browsing is not durable storage.

Use **Sikkerhetskopi** to download and keep a backup yourself. Restoring a file replaces the whole saved calendar; it does not merge calendars. See the [backup guide](app/README.md#manual-backup-and-recovery--epic-10) before restoring.

The app has no login, sharing, external calendar integration or background reminders. Timed tasks must start and end on the same date. **AI category suggestions are planned, not implemented.** No AI service or API key is used by the current app.

## Project status

Calendar features through **Epic 11 — week overview** are implemented. The automated ten-task run is recorded. Overall calendar acceptance is still open: [two external user trials](_bmad-output/implementation-artifacts/epic-5-user-trials.md), clean-environment startup, physical Android Chrome checks and broader user acceptance. Automated checks do not replace those activities.

AI remains **Epic 6**, after calendar acceptance. Provider, costs, server-side credentials, assessor test mode and live evaluation still need detailed planning. The [epic overview](_bmad-output/planning-artifacts/epics-and-stories-overview.md) distinguishes delivered work from remaining acceptance.

## Find your way around

Start with the [development process and evidence index](PROCESS.md) for requirements-to-code/test traceability, human direction of AI, review corrections and the remaining acceptance work.

| Location | Contents |
| --- | --- |
| `app/` | Application code, assets, tests and [detailed app guide](app/README.md) |
| `_bmad-output/planning-artifacts/` | Requirements, UX and planning documents |
| `_bmad-output/implementation-artifacts/` | Implementation decisions, reviews and acceptance evidence |
| `.logs/matthew/` | [Session logs](.logs/matthew/) and [open follow-ups](.logs/matthew/issues.md) |

Start with the [product brief](product-brief.md), [PRD](_bmad-output/planning-artifacts/prds/prd-smart-to-do-2026-09-27/prd.md), [UX design](_bmad-output/planning-artifacts/ux-designs/ux-smart-to-do-2026-09-27/DESIGN.md), [interaction design](_bmad-output/planning-artifacts/ux-designs/ux-smart-to-do-2026-09-27/EXPERIENCE.md) and [implemented architecture](_bmad-output/planning-artifacts/architecture/smart-to-do.md). Historical plans are labelled; Git history preserves earlier decisions. The source uses plain HTML, CSS and JavaScript with a small local Node server.

Vercel serves the static frontend from `app`: preset **Other**, empty Build/Install commands, Output Directory **`.`**. Updates to `main` trigger deployment; a push alone does not confirm successful publication.
