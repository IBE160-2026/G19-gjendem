# G19 — Smart To-Do

Solo project in **IBE160 Programming with AI**, Molde University College, autumn 2026 (15 credits). Student: **Matthew Ryan Gjendem**. Group: **G19 — Ctrl+AI**.

Smart To-Do brings personal tasks for work, school, family and other responsibilities into one calendar. It runs in PC and mobile browsers with Norwegian Bokmål controls, locally or at the published address below. Development follows the BMAD method with AI assistance.

## Open the published calendar

[Open Smart To-Do](https://g19-gjendem.vercel.app/)

The calendar is published on Vercel and can be opened without installing Node.js. Tasks and appearance settings are stored in the current browser, not in a shared online database. Data from localhost does not automatically transfer to this address, and devices do not sync.

Deployment settings: Root Directory `app`, Application Preset `Other`, empty Build and Install commands, Output Directory `.`.

## Latest version — 5 December 2026

**Epic 11: week overview** is implemented in commit `6d82e74`. Choose **Måned / Uke** above the calendar. Month remains the default; both views use the same saved tasks.

- PC: Monday–Sunday columns with aligned hourly rows and shared scrolling, initially at noon. Scroll upwards for morning and untimed tasks.
- Mobile: seven day agendas stacked vertically, with untimed tasks before timed tasks.
- Arrows move through weeks; **I dag** returns to this week. Categories, backgrounds, holidays, recurring tasks, conflict warnings and editing work in both views.
- Unsaved drafts remain protected, and week scroll position is retained after save/cancel and background updates.

Verification: **57 unit tests passed**, plus isolated week, recurrence, search, appearance, timetable, backup-boundary, desktop-fit and responsive browser checks. Independent review is complete and retained findings are fixed. User acceptance and testing on a physical Android phone remain open.

See the [week guide](app/README.md#week-overview--5-december-2026) and [Epic 11 implementation record](_bmad-output/implementation-artifacts/spec-11-week-overview.md). GitHub commits record the exact source version; Vercel publishes updates from `main` after its deployment finishes.

## Start the app locally

1. Install Node.js if it is not available. The app has been verified with Node.js 24.22.3. Check with `node --version`.
2. Download or clone this repository, then open its root folder in VS Code.
3. In the terminal, run:

   ```powershell
   node app/server.mjs
   ```

4. Open [the calendar](http://localhost:5173/) in Edge or Chrome. Keep the terminal running. Press Ctrl+C in the terminal to stop the app.

No package installation, account or API key is needed to run the current app. If port 5173 is already occupied, check whether the calendar is already running. Stop that earlier instance before restarting; keep the same address to retain access to your browser's saved tasks.

## Available now

- Month/week calendar switch with today marked, an expanded daily timetable and a separate list for that day's tasks without times.
- Create, edit, complete, reopen and delete tasks, with optional descriptions and dates.
- New dated tasks can repeat daily, weekly, fortnightly or monthly. Each occurrence can be edited, moved, completed or deleted independently. Monthly dates clamp in short months and return to the original day later. **Stopp gjentakelse** stops untouched occurrences after local today, retaining today, history, completed occurrences and individually edited future occurrences. There is no restart action.
- Jobb (blue), Skole (yellow), Familie (green) and Ellers (light brown), with Ellers as the default.
- **Vis kategori** filters month/week/day, upcoming, undated and completed views; **Vis alle** restores the overview. The past-unfinished review always spans all categories. **+ Ny kategori** saves a custom name and colour. Conflicts and cleanup still consider hidden categories.
- **Administrer kategorier** edits names and colours with presets, custom colour and a preview. Save applies to all linked tasks, including completed tasks; Cancel discards the row's draft. Renamed Ellers remains the default.
- **Tilpass utseende** previews background, calendar and day colours or a local background photo. Save retains choices, Cancel restores saved appearance, and Reset previews the defaults without changing tasks/categories.
- **Bilde bak hele rutenettet** adds one continuous photo behind all day cells, independently of the surrounding photo. Date labels and task cards stay readable. Remove the calendar photo to reveal the chosen day colour.
- Named Norwegian holidays show a red date, holiday names and a small Norwegian flag at the bottom-right. The current annual rules are calculated for 1900–2099; task entry is unchanged and coinciding holidays show both names.
- Optional start/end times on the same date. Time choices use five-minute steps; the timetable opens at noon. Overlapping unfinished tasks show red text and an overlap label. Tasks that end exactly when another starts do not conflict.
- Left sidebar for today, the rest of the week and next week onwards, with two tasks per section and inline expansion.
- **Uten dato** for tasks to schedule later, **Rydd side** to hide completed tasks without deleting them, and **Fullført** to view or reopen completed tasks.
- Local saving, failed-save feedback and protection against stale edits from another browser tab.

## Planned work

Epic 2 / FR-8 is complete and locally accepted; see the [category acceptance evidence](_bmad-output/implementation-artifacts/epic-2-acceptance.md). Filtering, category creation and rename/recolour were checked together, including completed tasks, saved drafts and the past-review window.

Epic 3 stories 3.1–3.4 / the existing FR-15 scope are complete and locally accepted; see the [appearance acceptance evidence](_bmad-output/implementation-artifacts/epic-3-acceptance.md). Both photos, colour/preview/save/cancel/reset behaviour, rendered readability and task/category preservation were checked together. The new [Story 3.5 — softer nature appearance](_bmad-output/planning-artifacts/story-3-5-soft-nature-appearance.md) is implemented and locally tested on 27 November 2026, visually accepted by the user on 29 November 2026. In "Tilpass utseende", choose "Bruk rundt kalenderen" or "Bruk i dagsrutene" under "Fjell og vann", then Save. Existing saved choices are retained.

The past-unfinished review is available: a notice counts incomplete tasks dated before today; "Se uferdige oppgaver" opens a near-full-screen list, oldest dates first, across all categories. Each task has "Lagre som utført" and "Endre". Editing uses the task form inside the same window; successful handling returns to the remaining list and the window closes when none remain. Completion preserves the task in Fullført. Cancel preserves saved data, and changed drafts require confirmation before discarding. Failed or stale saves retain the draft. The upper-left cross closes the window; Escape and backdrop clicks do not dismiss it. The notice returns on future visits while qualifying tasks remain. Date and cross-tab refresh do not force the window open or discard editor drafts.

Epic 1 / FR-17–18 is complete and locally accepted; see the [acceptance evidence](_bmad-output/implementation-artifacts/epic-1-acceptance.md). The notice refreshes across local midnight and return from inactivity without interrupting drafts. Cross-tab changes are explained inside an active review editor. Stage 1 still needs calendar-wide acceptance/user trials and published-site checks. Categories, appearance customisation and named Norwegian holidays are available.

Stage 2 will add AI category suggestions that the user accepts, rejects or changes. **AI is not implemented yet.** Before that stage, we will create epics and stories, select a service, document costs and what data is sent, and keep the API key on the server in an uncommitted `.env` file. No provider or model has been selected. The current app does not read `.env` or call an AI service.

A clearly labelled test mode with fixed suggestions is planned so an assessor can test the workflow without our key or a paid account. We will prepare 20 fictional tasks and written category criteria; fixed test responses do not demonstrate live AI accuracy. The live target remains at least 16 acceptable suggestions out of 20, with failure handling tested separately. Free-text interpretation is a possible later extension, not an approved implementation commitment.

## Run tests

From the repository root, run the model tests; these need only Node.js:

```powershell
node --test app/*.test.mjs
```

They cover date and time validation, overlap rules, weekly grouping, persistence, stale changes, descriptions, undated tasks and recoverable cleanup.

Browser tests additionally require Playwright and Microsoft Edge. Install Playwright in a separate test-tools folder if necessary (`npm install playwright` there), then set `PLAYWRIGHT_MODULE` to that installation's absolute `node_modules/playwright` directory. This is only needed for automated browser tests, not for running the app.

Keep the app server running in one terminal. In a second PowerShell terminal at the repository root:

```powershell
# Replace the example with your actual Playwright installation path.
$env:PLAYWRIGHT_MODULE = 'C:/path/to/test-tools/node_modules/playwright'
node app/week-check.mjs
node app/browser-check.mjs
node app/past-unfinished-check.mjs
node app/past-actions-check.mjs
node app/past-refresh-check.mjs
node app/timetable-check.mjs
node app/sidebar-check.mjs
node app/time-picker-check.mjs
node app/description-check.mjs
node app/completed-check.mjs
node app/undated-check.mjs
node app/categories-check.mjs
node app/category-edit-check.mjs
node app/category-acceptance-check.mjs
node app/appearance-check.mjs
node app/grid-image-check.mjs
node app/appearance-acceptance-check.mjs
node app/holidays-check.mjs
```

These suites cover task editing, completion and deletion; timetables and conflicts; week boundaries and sidebar expansion; time selection; descriptions; cleanup/restoration; and undated task scheduling. They use isolated browser contexts, not the user's saved tasks. Generated screenshots are local test artifacts.

For a quick manual check: create one dated task and one undated task, refresh and confirm both remain, schedule the undated task, complete it, use Rydd side and reopen it through Fullført. The ten-task acceptance set, two external user trials and 20-task AI evaluation remain targets; automated checks do not replace these evaluations.

## Storage and limitations

Source code and documentation are versioned on GitHub. **The tasks you enter are stored only in this browser**, using localStorage. They are not uploaded to GitHub, stored in a cloud database or synchronised across devices. Use the same browser profile and address: `localhost` and `127.0.0.1` have separate storage. Clearing browser/site data removes tasks; private browsing is not durable storage.

The current app has no login, sharing, external calendar integration or automatic reminders. Time intervals require a date and must start and end on that same day; overnight tasks are not supported. Narrow screens use a seven-column mobile month without horizontal scrolling, with vertical scrolling allowed. A selected day opens a large dialog; upcoming tasks appear below the calendar. PC keeps its left overview and inline day. AI credentials must never be added to public code or browser JavaScript when Stage 2 is built.

Recurrence uses finite series definitions and saved exceptions, without writing records during browsing. The upcoming recurrence preview covers today and the next 89 days; calendar month/week navigation shows later occurrences without ending the series. The past review displays an exact pending total and dated 90-day pages, beginning with the oldest pending task. Earlier/later controls and **Gå til eldste** retain access to history. Existing single tasks remain single; recurrence is selected only at creation.

Run recurrence checks with `node --test app/recurrence.test.mjs` and, using the existing Playwright/local-server setup, `node app/recurrence-check.mjs`. Local implementation and emulated browser checks do not establish physical Android acceptance, Epic 5/7 completion or deployment.

## Project documentation

- [Product brief](product-brief.md) — purpose, scope, measurable targets and the 6 October feedback response.
- [PRD](./_bmad-output/planning-artifacts/prds/prd-smart-to-do-2026-09-27/prd.md) — functional requirements. Reconciled on 13 October with approved completion and time rules; includes delivered versus remaining work.
- [UX design](./_bmad-output/planning-artifacts/ux-designs/ux-smart-to-do-2026-09-27/DESIGN.md) and [interaction design](./_bmad-output/planning-artifacts/ux-designs/ux-smart-to-do-2026-09-27/EXPERIENCE.md).
- [Epics and stories overview](./_bmad-output/planning-artifacts/epics-and-stories-overview.md) — current delivery and remaining acceptance work; links to detailed implementation evidence.
- [Implemented architecture](./_bmad-output/planning-artifacts/architecture/smart-to-do.md) — current modules, storage and deployment boundaries; [historical technical proposal](./_bmad-output/planning-artifacts/technical-plan-smart-to-do.md).
- [Implementation records](./_bmad-output/implementation-artifacts/) — individual changes, decisions, verification and review notes.
- [Detailed app guide](app/README.md).

The current implementation uses plain HTML, CSS and JavaScript with a small Node.js server. Historical planning documents describe the plan at the time; implementation records and commits show later decisions. The approved epics/stories overview records remaining work. The 6 December reconciliation aligns the brief, PRD and current epic overview; older planning snapshots are explicitly marked historical. A consolidated requirement-to-test index and remaining calendar/user acceptance are separate follow-up work.

Story 3.5: the bundled mountain image is available independently for surroundings and grid from "Tilpass utseende". Verify with `node app/nature-appearance-check.mjs` from the repository root while the server runs, using the same Playwright setup as other browser checks. Original image provenance is in `_bmad-output/planning-artifacts/ux-designs/story-3-5/README.md`. User visual acceptance was given on 29 November 2026.

Desktop refinement: Story 3.5 also fits the closed month and action bar into tested ordinary PC viewports. `node app/desktop-fit-check.mjs` checks five/six-week months at 1366x768 and 1920x1080, compact past notice, two previews plus Vis mer, a dense holiday, day opening/closing and draft preservation across resizing. Open forms/day views and small or zoomed windows can still scroll. User visual acceptance was given on 29 November 2026.

Epic 4 / FR-16 is locally accepted on 29 November 2026: [holiday verification](_bmad-output/implementation-artifacts/epic-4-acceptance.md). The outside-coverage explanation is visible on PC as well as smaller screens. Story 3.5 has the user's visual approval. Broader calendar user trials and production checks remain pending.


Epic7 responsive layout: Stories7.1–7.4 implemented locally. Use `node app/responsive-check.mjs` with the same Playwright setup and local server as other browser checks. [Verification and device limitations](_bmad-output/implementation-artifacts/epic-7-verification.md). Physical Android Chrome keyboard/touch acceptance is still pending; mobile and PC store separate tasks per browser/site.

Epic 9 task search is available: Søk searches titles/descriptions across all dates and categories, including completed records, with an unfinished-only option and grouped monthly recurrence browsing. [Usage and verification](app/README.md#task-search--epic-9-5-december-2026). Run `node --test app/*.test.mjs` and `node app/search-check.mjs` with the existing isolated Playwright setup. User acceptance and physical Android checks remain pending.

Epic 10 manual backup is available under **Sikkerhetskopi**. Download the saved calendar, then choose a backup file to preview and explicitly replace the whole calendar. Tasks, recurrence exceptions, categories and both saved backgrounds are included. [Backup and recovery guide](app/README.md#manual-backup-and-recovery--epic-10). Run all unit checks with `node --test app/*.test.mjs` and isolated desktop/mobile backup checks with `node app/backup-check.mjs` using the existing Playwright setup. Downloads must be located and kept by the user; this is not cloud synchronisation. Physical Android and user acceptance remain separate.
