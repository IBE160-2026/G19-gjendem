---
title: 'Epic 11 week overview'
type: 'feature'
created: '2026-12-05'
status: 'done'
route: 'dispatch'
baseline_commit: 'a85d83e7e6b260b297a5ff1fbd1d812f2fc492b6'
review_loop_iteration: 0
context:
  - '_bmad-output/implementation-artifacts/epic-11-context.md'
---

<frozen-after-approval>
## Intent

Add a week overview so the user can inspect timed activities and busy days with more space. Switch between month and week using the same saved tasks. On 5 December the user approved the proposed desktop seven-column Monday–Sunday timetable with times downwards and mobile day agendas stacked vertically. Month remains the initial/default view.

## Boundaries & Constraints

Preserve the existing month layout and mobile whole-month default. Keep category colours/filtering, completion/cleanup, recurrence identities/exceptions, holidays, descriptions and conflict rules. View/navigation changes must not write or duplicate task records. Preserve unsaved drafts and stale-edit protection. Use the coherent cached storage pair introduced by Epic 10; never introduce unlocked live-storage rendering.

Do not add drag-and-drop, multi-day task durations, cloud sync, AI or automatic deployment. No actual user data may be used in development tests.

## I/O & Edge-Case Matrix

| Scenario | Expected behaviour | Failure handling |
| --- | --- | --- |
| Month/week switch | Same task identities and completion/category state in either view | No storage mutation |
| Week across month/year boundary | Seven correct local dates and recurring occurrences | No UTC date shift or missing boundary dates |
| Timed and untimed tasks | Distinguishable readable placement in selected design | No task hidden solely for lacking time |
| Filters, holidays and conflicts | Existing meaning and indicators preserved | Conflicts still consider filtered-out tasks |
| Editing/navigation | Reuse existing validation, recurrence and draft guards | Failed writes retain draft |
| Cross-tab refresh/rotation | Coherent saved state; preserve active draft | No stale overwrites |
</frozen-after-approval>

## Approved Interaction Decisions

Måned/Uke buttons select the view without changing saved tasks. Monday–Sunday week contains the selected/expanded date, otherwise the currently shown date; I dag returns to the actual current week in week mode. Arrows move seven local days or one month according to mode. Switching back shows the anchor date's month. View selection is in memory only. Date range labels and navigation accessible names describe the current mode.

Desktop: seven aligned day columns, an untimed section and the existing full-day hourly timetable convention, with every task's exact start/end shown and tasks ordered within each hour. Shared vertical scrolling keeps the seven days aligned; start at noon on initial week entry, all hours remain reachable. No duration dragging/resizing. Mobile: seven chronological day sections with date, untimed tasks then time-sorted timed tasks; vertical scrolling only. Both show empty days, today, named holidays/flags and + entry. Reuse task editing/completion and existing day editor; a timed entry prefills date/start only. Preserve explicit draft discard confirmation on view/week navigation and focus on the resulting controls/editor.

## Code Map

- `app/main.js`: `shown`, `taskRanges`, `render`, `navigate`, `taskCard`, expanded-day rendering, `openEditor`, `redrawPreservingEditor` and responsive node movement. Current recurrence projection is month-based; week range must include both months at boundaries. Navigation currently increments months. Reuse existing task cards/actions and draft guards, but inspect editor host/focus handling before adding the new surface.
- `app/model.js`: date arithmetic, recurrence projection, time ordering, conflicts and holiday data. Keep local calendar semantics and finite series definitions. Add pure week-date helpers only where useful.
- `app/index.html`, `app/styles.css`: calendar header/navigation and responsive calendar surface. Month's seven-column mobile layout and PC fit are existing contracts.
- `app/restore-storage.js`: `calendarStorage`, `calendarWrite`, `refreshStorage` maintain the shared coherent view. Week rendering must use the same model/storage boundary.

## Tasks & Acceptance

- [x] Record approved layout choices and numbered 11.1–11.4 stories: navigation, desktop/mobile week surfaces, shared task actions/invariants, verification.
- [x] `app/model.js`, `app/week.test.mjs`: week date/range helpers with month/year/DST boundary coverage.
- [x] `app/main.js`, `app/index.html`, `app/styles.css`: view switch, week navigation and selected layouts; reuse tasks/actions without losing drafts.
- [x] `app/week-check.mjs`: desktop/mobile rendering and editing, recurrence boundaries, filters/completion, conflicts, drafts and cross-tab checks.
- [x] PRD, UX, epic overview and README: document the selected behaviour and actual verification.

Given a task in the displayed week, switching views preserves its identity and saved values. Given a week spanning months or years, all seven local dates and matching recurring occurrences remain available. Given an unfinished overlapping pair or a renamed category, week cards retain the same indicators as month cards. Given a dirty editor, navigation cancellation retains its values; a failed save does not close it. Given a cross-tab update or resize, the active editor survives and stale saves reject. Given mobile width, the week reads vertically without page-level horizontal scrolling. Given desktop width, all seven columns align against the same hourly rows and later hours remain accessible. At supported date boundaries, unavailable adjacent dates/navigation must be disabled rather than generating invalid stored dates.

## Implementation Notes

One cohesive user goal with reversible code changes, no data migration or deployment. Reuse cached calendarStorage and existing taskCard/editor workflows. Add an explicit week editor host/anchor as needed; do not assume month DOM row structure in placeDay, openEditor or redrawPreservingEditor. Preserve editor nodes, focus and scroll during refresh/rotation. Project the entire visible week plus the existing upcoming range, including dates outside the anchor month. Holiday calculations must cover every year represented. Sidebar periods stay based on real today. Scope weekly CSS separately so existing month fit/background/rounded surfaces remain unchanged. Use existing no-clock and same-day time validation; preserve all four recurrence intervals and effective moved/deleted/stopped exceptions.

Implementation handoff: sequential work, no commits/push; parent handles review and logs. Keep unrelated untracked files untouched. Use isolated fictional browser data. Playwright is installed at C:/Users/mgjen/AppData/Local/OpenAI/Codex/runtimes/cua_node/db1cc9e06a6c48d6/bin/node_modules/playwright, channel msedge; store evidence under ignored app/test-results. Verify/restart only this project's server listener on 5173 if necessary. Read CLAUDE.md. Send milestone updates. Test matrix rows directly; do not claim physical Android acceptance.

## Spec Change Log

- 2026-12-05: user approved the recommended PC/mobile layouts and requested implementation; recorded interaction details and shared editor/storage constraints before implementation.

## Review Triage Log

Review diff is stored in ignored `app/test-results/epic11-review.diff`, rather than shared system temp, because prior reviewer sessions could not access that temp location. Three independent review layers completed before triage; edge-case layer returned no findings.

| Finding | Verdict | Evidence and route |
| --- | --- | --- |
| Blind 1: external refresh loses scroll/focus without editor | medium | saved-state calls render directly and replaces week controls; no restoration in that path. Patch existing render position preservation and equivalent focus restoration. |
| Blind 2: save/cancel/day close loses scroll | medium | These handlers call render after removing editor; only navigate/redrawPreservingEditor preserved week position. Same root cause as Blind 1; patch centrally. |
| Blind 3: week accessible task details absent | medium | taskCard sets a title-only aria-label and provides aria-description only for month. Patch the existing description for week, retaining month badge scope. |
| Blind 4: inefficient day-first keyboard traversal | false | The DOM follows chronological day agendas, with native focusable controls; the seven day columns have no grid keyboard contract. A row-first traversal is a design alternative, not demonstrated loss of access. Sticky-header focus obstruction was not reproduced; no new keyboard widget introduced. |
| Blind 5: recurrence variants/exceptions untested in week | medium | week browser fixture covers daily only; helper test does not assert non-daily expected occurrences. Patch focused week tests with expected variant and exception identities. |
| Blind 6: crowded/narrow/long-content layout untested | medium | Existing assertions check aligned noon rows but only sparse 1440/390 fixtures. Patch the new week harness with dense content and narrow desktop/zoom-equivalent widths. |
| Blind 7: read failure/recovery untested in week | medium | New surface has disabled-write/error branches but week checks only inject write failure. Patch isolated invalid-read and recovery assertions. |
| Blind 8: real-today sidebar during week navigation untested | medium | Calendar navigation headings are checked, but upcoming group content is not. Patch assertions after distant navigation. |
| Blind 9: Oslo DST coverage overclaimed | low | Unit fixture includes transition dates but no timezone setting or adjacentWeek crossing. Direct test correction: explicit Oslo timezone and forward/backward transition navigation. |
| Gap 1: upcoming preview masks week projection | medium | Accepted pre-verified evidence: browser January tasks also come from today+89-day range. Patch distant crossing-week expected occurrence IDs; same verification root cause as Blind 5. |

All retained findings are direct corrections to the existing renderer or tests, add no public surface, and address demonstrated state. No intent change or deferred product issue.

## Verification

Implemented and locally verified 5 December 2026. All 57 unit tests pass (including four week boundary/identity tests; explicit Europe/Oslo DST navigation coverage). Isolated fictional-data Edge week checks pass at 1440/390px: year crossover, stable IDs/read-only switches, holidays/today, aligned hourly rows, exact noon entry after settled frames, reachable late hours, vertical mobile layout, filters/hidden conflicts, completion/cleanup/reopen, date/start-only entry, draft cancellation, failed saves, rotation, cross-tab stale rejection, saved grid appearance, undated editing and 1000/9999 navigation boundaries. Screenshots under ignored app/test-results/week-1440.png and week-390.png were visually inspected.

Existing recurrence, search, appearance, timetable, backup-boundary, desktop-fit and responsive checks pass. Responsive/search harnesses now wait for asynchronous coordinated save/fresh-read completion before assertions. Desktop view controls share the existing header row so month fit remains intact. git diff --check passes. Three independent review layers completed; all retained findings were corrected and verified. No migration, push or deployment performed. Physical Android and user acceptance remain separate.


Review patches: centralized week scroll retention after save/cancel/close/background refresh, stable focus restoration and accessible task details. Expanded browser checks cover all four recurrence types and moved/deleted/stopped exceptions in a distant 2030 week outside the upcoming preview, crowded long content at 1440/1001/720 CSS px (720 simulates 200% layout zoom on 1440px), read-failure/recovery, actual-today sidebar contents and retained scroll/focus.
