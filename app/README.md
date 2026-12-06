# Smart To-Do — detailed app guide

For the current overview, published app link and startup instructions, see the [project README](../README.md). The app needs no package installation; the optional browser-test tools below are separate. Dated verification counts describe the revision tested at that time.

Holidays: named Norwegian public holidays appear as red dates, names and a small bottom-right Norwegian flag. Includes New Year's Day, Maundy Thursday, Good Friday, Easter Sunday/Monday, 1 and 17 May, Ascension, Pentecost Sunday/Monday and Christmas Day/Boxing Day. Coincident dates retain both names (17 May 2027 is also Pentecost Monday). This is a named-holiday indicator, not the official flag-day calendar; ordinary Sundays and holiday eves are not separately labelled. Current annual rules are calculated for 1900–2099 rather than reconstructing historical law; outside this range a notice is shown and tasks still work. Nothing is inserted into task storage. The calculation works offline. Tests: `node --test app/holidays.test.mjs`, `node app/holidays-check.mjs`.

Holiday sources checked 18 October 2026: [Norwegian holiday law](https://lovdata.no/dokument/NL/lov/1995-02-24-12), [1 and 17 May law](https://www.arbeidstilsynet.no/regelverk/lover/lov-om-1-og-17-mai//), [US Naval Observatory Gregorian Easter algorithm](https://aa.usno.navy.mil/faq/easter), and dated checks against Time and Date's Norwegian calendars for [2026](https://www.timeanddate.no/merkedag/norge/2026) and [2027](https://www.timeanddate.no/merkedag/norge/2027).

The separate "Bilde bak hele rutenettet" picker adds one cover-cropped image behind the whole month grid, including blank leading/trailing cells. It does not repeat per day. Task cards and date labels remain opaque; expanded-day and editing panels remain readable. Both photo choices share Save/Cancel/reset but have separate remove buttons and independent loading jobs. Older appearance records without gridImage remain valid. `node app/grid-image-check.mjs` verifies continuous rendering, navigation, persistence and cancellation. Both photos use the limits below; the browser may reject saving if their combined size exceeds available storage, retaining the draft for retry.

Appearance: "Tilpass utseende" below the calendar offers presets and separate surrounding, calendar and day-cell colours. A JPG/PNG/WebP photo fills the viewport background with centred cover cropping. Files are processed locally (maximum 10 MiB / 40 megapixels, resized to 1600px and re-encoded as JPEG, capped at 1.5 million data-URL characters); nothing is uploaded. The browser must have enough local storage. Preview is immediate; Save persists, Cancel restores the latest saved version. Reset previews defaults and requires Save. It never resets categories or tasks. Choices use a separate versioned storage key and stale saves from another tab are rejected. Clearing site data removes appearance as well as tasks. Restart the local server after updating it to serve the new appearance module. Verify with `node --test app/appearance.test.mjs` and `node app/appearance-check.mjs` (Playwright setup below).

From the repository folder in the VS Code terminal:

```powershell
node app/server.mjs
```

Open http://localhost:5173 in Edge or Chrome. Keep the terminal running; Ctrl+C stops the server. If the port is occupied, stop the previous instance rather than selecting a different port. Use the same address and browser profile each time: localhost and 127.0.0.1 have separate storage.

The app supports month navigation, today marking, inline task creation/editing, four categories, completion/reopening, confirmed deletion and persistence. Click a date to expand its timetable and right-hand untimed list. Optional start/end times must both be supplied or both empty, with end later than start on the same day. Hour buttons prefill the start only. The scrollable timetable includes all 24 hours and opens at noon. Saving collapses the expanded day.

Opening an empty time chooser sets the editable draft to 12:00, with hour and five-minute selects (00,05,...55). Changing either selector immediately updates the draft field and leaves the chooser open for further adjustments. Only "Lagre oppgave" persists the task; closing the chooser keeps the selected draft time. Users can also type HH:mm in five-minute steps. Existing off-step saved times are preserved when unchanged; editing their titles/categories does not round them. Clear both fields to remove times. Test with `node app/time-picker-check.mjs` using the same optional Playwright setup below.

Overlapping unfinished tasks on the same date have red titles and an "Overlapper" cue. Touching intervals do not conflict. Completed tasks remain visible but stop contributing conflicts. Clearing both times moves a task into the selected day's untimed list. Existing tasks without time fields remain valid without migration. AI is a later increment. No sample tasks are inserted into user storage.

Use "Vis kategori" to filter month/day views, the upcoming sidebar, Uten dato and Fullført. "Vis alle" clears the filter; reloading also starts unfiltered. Conflicts always consider all categories. Rydd side still archives all completed tasks, including those hidden by the filter. New tasks default to Ellers. If a saved task belongs to another category, the active filter follows it so the result remains visible.

"+ Ny kategori" creates a category with a trimmed unique name (1–40 characters) and chosen colour. Its cards use a pale tint and coloured accent for readability. Categories and tasks are saved together in browser storage; legacy tasks are preserved. Run `node app/categories-check.mjs` for filter, persistence, draft and failure checks using the Playwright setup below.

The past-unfinished review is an intentional exception to the category filter: it shows all qualifying categories. Epic 2 is locally accepted; `node app/category-acceptance-check.mjs` verifies custom rename/recolour across all task views, stable records and all-category cleanup. See [acceptance evidence](../_bmad-output/implementation-artifacts/epic-2-acceptance.md).

Epic 3 is locally accepted; `node app/appearance-acceptance-check.mjs` checks both photos together, rendered text contrast, independent removal, saved reset and preservation of task/category data and drafts. See [appearance acceptance evidence](../_bmad-output/implementation-artifacts/epic-3-acceptance.md). The existing appearance and grid-image suites cover additional failure and asynchronous-image paths.

"Administrer kategorier" lists every category, including defaults, with name, preset colours, a custom colour picker and a live preview. Each row has Save and Cancel; only saving changes the actual calendar. All associated tasks, including archived/completed tasks, use the updated display name and colour. Ellers remains the default even after renaming. Category IDs remain fixed, so task records need no migration. Duplicate names, failed writes and stale category edits are rejected while retaining the draft. Run `node app/category-edit-check.mjs` for these behaviours, saved task drafts and renamed defaults.

Dates are optional. Open "Uten dato" and choose "+ Ny oppgave uten dato" to capture a task before scheduling it. Assigning a date in the editor places the same record in the calendar; clearing the date returns it to this list. Times require a date. Undated completed tasks also support cleanup and reopening through "Fullført". Run `node app/undated-check.mjs` to check this lifecycle, draft preservation and failed writes.

The left sidebar groups tasks into today, the remaining days of the current Monday–Sunday week, and next week onwards. Each section shows two tasks, with inline Vis mer/Vis mindre expansion. Dates are relative to real local today, even while browsing other months. Tasks can be edited or completed directly from these lists; future-task editing opens the correct month. Completed items remain visible. Sidebar expansion is temporary UI state and is reset on page reload.

"Rydd side" archives all completed tasks across dates, hiding them from the month, timetable and upcoming sidebar without deleting them. "Fullført" lists every completed task, archived or not. Unchecking a completed item reopens and unarchives it; its original date, category, times and description remain. Newly completed tasks stay visible until cleanup is explicitly used again. Legacy records without an archived flag are visible as before. Run `node app/completed-check.mjs` for cleanup and restoration browser checks.

Click a task title to edit its title, optional multiline description, date or category. Descriptions are shown in the editor; calendar and sidebar cards retain compact titles. Clearing the description is supported, and legacy records without it are treated as having an empty description without migration. Use its checkbox to complete/reopen without opening the editor; completed titles stay visible with strikethrough. Delete is available inside the editor and requires confirmation. Legacy records without a completed field are treated as unfinished without an automatic migration. Stale edits/deletes are rejected if another tab changed the record; cancel and reopen to use the latest version.

Tasks are stored locally in the browser, not in Git or on a server. Clearing site data removes them; private browsing does not provide durable storage. Corrupt/unsupported data is left untouched and an error is shown. Normal writes are coordinated across tabs using Web Locks in supported browsers.

Run automated model checks:

```powershell
node --test app/model.test.mjs
```

## Optional browser-test setup

Install Microsoft Edge and keep `node app/server.mjs` running in one terminal. In a second PowerShell terminal at the repository root, install Playwright in a separate test-tools folder (requires internet for installation):

```powershell
$testTools = Join-Path $env:LOCALAPPDATA 'SmartToDo-test-tools'
New-Item -ItemType Directory -Force -Path $testTools | Out-Null
npm install --prefix "$testTools" playwright
$env:PLAYWRIGHT_MODULE = Join-Path $testTools 'node_modules/playwright'
node app/week-check.mjs
```

If Playwright is already installed, set `PLAYWRIGHT_MODULE` to that installation's absolute module directory instead. Tests launch installed Edge in isolated profiles with fictional data, never your saved calendar. Generated evidence stays under ignored `app/test-results/`.

Other checks use the same setup: `node app/browser-check.mjs`, `node app/timetable-check.mjs`, `node app/sidebar-check.mjs`, `node app/recurrence-check.mjs`, `node app/search-check.mjs`, `node app/backup-check.mjs`, `node app/appearance-check.mjs`, `node app/desktop-fit-check.mjs` and `node app/responsive-check.mjs`. Additional focused checks are named alongside their features below/above. Installing test tools does not establish that these checks or the clean-machine acceptance run have passed.

Whole-calendar check: `node app/acceptance-check.mjs` uses the same Playwright setup but defaults to the published site, without requiring a local server. Set `ACCEPTANCE_URL` to test another address. It creates ten fictional tasks in isolated profiles at 1440/390px. See [results and limits](../_bmad-output/implementation-artifacts/epic-5-calendar-acceptance.md) and the separate [external trial guide](../_bmad-output/implementation-artifacts/epic-5-user-trials.md).

Manual acceptance: add a task using a day's plus, confirm Ellers is the default, select another category and date, save, reload and verify it remains. Check previous/next month and I dag. Enter a blank title; it must not save. Cancel an edited form and verify the discard confirmation. The first working slice uses a small allowlisted Node HTTP server instead of the proposed Vite toolchain; the app itself is standard browser HTML/CSS/JavaScript.

Recurring tasks: choose Gjentakelse on a new dated task. Daily, weekly, fortnightly and monthly series continue until Stopp gjentakelse; monthly dates clamp then return to their anchor. Edits, moves, completion and deletion affect one occurrence. Stopping after local today retains today, history, completed and individually edited future occurrences. Retained completions can still be reopened. Existing single tasks stay single; stopped series have no restart.

Upcoming recurrence previews cover 90 days; navigate the calendar for later dates. Past review gives an exact total and oldest-first 90-day pages. Storage keeps finite series and exceptions, with read-only projection and atomic writes. Run `node --test app/recurrence.test.mjs` and `node app/recurrence-check.mjs` (same isolated Edge/Playwright setup). Physical Android acceptance and deployment remain separate.

## Task search — Epic 9, 5 December 2026

Søk opens a separate window from the calendar actions. Type a literal part of a title or description; matching ignores case and normalizes Unicode while retaining Norwegian letters. It searches all categories and dates, including Uten dato and completed/archived records. Bare uferdige excludes completed results. Rows show the current category name, effective date/time and status. Empty input and no matches have distinct messages; unreadable storage displays an error without changing data.

Matching limitation: typographical ligatures such as ﬀ are not expanded to ordinary letters (ff). Use the spelling stored in the task for those uncommon characters. Norwegian upper/lowercase letters and composed/decomposed accents are supported.

Recurring activities appear once with frequency and stopped state. Expand one to browse matching dates a month at a time, initially at the closest matching date to today (future wins ties). Moved exceptions use their effective dates; changed undated occurrences have a separate Uten dato subsection. Deleted and stopped-away occurrences are excluded. Root pages contain at most 50 tasks/activities, ordered by Norwegian title and stable identity. Counts label activities, not an infinite occurrence total.

Selecting a task closes search and opens the existing editor at its date or undated area. Unsaved drafts require the existing discard confirmation; failures retain drafts. Closing or Escape returns focus to Søk. Query/filter remain only in memory. Another-tab updates refresh results; selection rereads the record and refuses stale results. Search never saves tasks or virtual occurrences.

Verification: `node --test app/*.test.mjs` (43 passing, including six search tests); `node app/search-check.mjs` (isolated Edge at 1440/390px) and `node app/recurrence-check.mjs` passed on 5 December 2026. Search screenshots are in ignored app/test-results. Requires the same Playwright setup as other browser checks. User acceptance, real Android keyboard/touch testing, Epic 5 trials and deployment remain pending/separate.

## Manual backup and recovery — Epic 10

Open **Sikkerhetskopi**, then **Last ned gjeldende kalender**. The UTF-8 JSON file includes saved tasks (also undated/completed/tidied), finite recurrence definitions and all exceptions, category identities/overrides and both saved JPEG backgrounds. Unsaved drafts and unrelated browser keys are excluded. Check that the downloaded file actually exists; a browser download request is not proof of disk persistence. Keep the file somewhere you control; it contains your calendar text and photos without encryption.

Choose a JSON file (maximum 12 MiB) to validate and preview counts and appearance. Nothing changes during preview or Cancel. Restore uses **replacement**, never merging: download the current calendar first if you want to keep it, tick the explicit whole-calendar confirmation, then choose **Erstatt kalenderen**. Save or cancel task/category/appearance drafts and finish image processing first. Any saved change in another tab after preview requires selecting the file again. Safe restore requires Web Locks (modern Edge/Chrome); download and preview remain available without it. A successful restore reloads all calendar/search/appearance views.

The version-1 format has app=smart-todo, format=calendar-backup, version, exportedAt, state and canonical appearance. Invalid current storage cannot be exported as an empty calendar; a valid backup may explicitly replace it. Invalid/foreign/unsupported files, JPEG decode failures and oversized files are rejected without writes.

Recovery uses a temporary before-image journal and fixed task→appearance locks. If a write fails, the old pair is restored. After an interrupted restore, reload the page to recover before ordinary app use. If storage remains unavailable/full, free space without clearing this site's data and reload. A malformed recovery journal blocks use instead of guessing which data to write; preserve the browser's site data and seek help rather than deleting the journal. The journal requires additional free local storage; if it cannot be written, the calendar stays unchanged. Do not clear site data while recovering.

Browser downloads vary on phones and managed browsers: locate the downloaded JSON in the browser/download app, then transfer the file yourself if needed. This is not cloud backup or cross-device synchronisation. Physical Android and broader user acceptance remain separate.

Verification: node --test app/*.test.mjs and node app/backup-check.mjs (same isolated Playwright setup). Browser evidence is saved under ignored app/test-results/backup-*.png and backup-*.json.

All calendar, category, search, past-overview and appearance reads use one cached saved pair. Startup, storage-event refresh, ordinary writes and replacement acquire task then appearance locks; the pair and its consumers refresh before releasing them. Change notifications identify the stores that actually changed, so an unrelated task save does not warn an open appearance draft.

Recovery frees both replaceable stores before restoring either before-image, retaining the journal until the pair is complete. This also recovers when old tasks plus incoming photos would exceed quota. Image-bearing imports require actual browser decoding. File validation progress/readiness and a one-time successful-restore message are announced. A removed category's unsaved draft can be individually cancelled or discarded through the manager.

The backup browser check also runs `backup-boundary-check.mjs`: empty-device recovery, real JPEG decoder rejection, missing decoder, notification-storage failure, orphan category drafts and actual competing writer/restore and restore/restore operations with coherent-view assertions. All fixtures are fictional and browser contexts are isolated.

## Week overview — 5 December 2026

Use Måned/Uke to switch between the same saved tasks. Month remains the default on reload. Week uses the selected day (otherwise the shown date), Monday–Sunday; arrows move seven local dates and I dag returns to the actual current week. Switching back shows the anchor month. Navigation/view selection never writes tasks. The 1000/9999 date boundaries disable unavailable navigation.

Desktop has seven aligned columns, an untimed section and one shared scroll through all 24 hourly rows, initially at noon. Each card shows exact times; crowded hours grow across every column. Scroll upwards for untimed and morning tasks. Mobile stacks seven day agendas, untimed before time-sorted tasks, with vertical scrolling. Date headings open the existing day editor; + adds a dated task and hourly + supplies only its start time. Saved colours/photos, today, holidays, categories, conflicts, completion/cleanup and recurring exceptions retain their meaning. Upcoming periods still use actual today.

Changed drafts require explicit discard confirmation on navigation; cancelling or a failed/stale save keeps the draft. Resizing and cached cross-tab updates retain the existing editor and comparison snapshot. No new storage format, migration, cloud service or deployment.

Verified locally: 57 unit tests (`node --test app/*.test.mjs`), including week/year/leap/DST boundaries, plus `node app/week-check.mjs` at 1440/390px. Week checks exercise recurrence across the new year, read-only switches, exact noon positioning after settled frames, aligned rows/late hours, mobile overflow, holiday flags, filters/conflicts, completion/cleanup/reopening, draft cancellation, failed writes, resize, cross-tab stale saves, saved grid appearance, undated editor access and supported navigation limits. Evidence: ignored `app/test-results/week-1440.png` and `week-390.png`.

Existing recurrence, search, appearance, timetable, backup-boundary, desktop-fit and responsive browser suites also pass. Responsive/search checks now wait for coordinated asynchronous saving/fresh-read navigation before inspecting the result. These are isolated fictional-data Edge checks, not physical Android touch/keyboard or user acceptance. Three independent review layers completed; retained findings are fixed and logged in the week spec. Expanded checks cover distant recurrence variants/exceptions, crowded long content at 1001px and zoom-equivalent 720px, read-failure/recovery, actual-today sidebar content, scroll/focus retention and explicit Oslo DST navigation.
