---
title: 'Epic 8 recurring tasks'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_commit: '89733776149e3bf274b26d057d37976af9092e6d'
route: 'dispatch'
review_loop_iteration: 0
---

<frozen-after-approval>
## Intent

The user wants regular activities to continue without re-entering them. Add daily, weekly, fortnightly and monthly recurrence with no required end date. Repetition continues until explicitly stopped. Editing and completion affect only one occurrence in this version. Use the existing Norwegian task editor and preserve PC/mobile calendar behaviour.

## Boundaries & Constraints

Always preserve existing single tasks and saved appearance/categories, local date/time semantics, same-day paired times, failed-save drafts, stale-write protection and recoverable cleanup. Historical and completed occurrences must not disappear when stopping a series. Show a distinct stop action instead of conflating it with ordinary occurrence deletion. Store a finite series definition and exceptions rather than attempting to create infinitely many records. Bound rendering/query work and make any upcoming preview range understandable.

Never introduce bulk series editing, login, cloud sync, background notifications or AI as part of this epic. Do not mark physical Android acceptance complete. Starting this epic supersedes the earlier suggested order; it does not close outstanding Epic 5/7 checks.

## I/O & Edge-Case Matrix

| Scenario | Input/state | Expected behaviour | Error handling |
| --- | --- | --- | --- |
| New dated task | A confirmed frequency and optional valid times | Persist one series and display its dated occurrences | Failed write preserves form; no partial series |
| Undated task | Repetition selected | Explain that a start date is required | Reject save until corrected |
| Independent occurrence | Edit, completion, reopen or deletion | Only that identity changes; reload does not recreate deleted occurrences | Stale or failed writes retain saved state |
| Date transitions | Weekly/fortnightly interval crossing DST or year | Preserve chosen local weekday/time | No UTC-day shift |
| Existing single tasks | Legacy browser data without series | Behave exactly as before | Corrupt data is never replaced with empty state |
| Stop | Explicit stop request | Stop untouched future occurrences after today; retain today, past, completed and individually edited future occurrences | Failed or stale writes preserve state |
| Short month | Monthly anchor31, February then March | Use final day in February and return to31 in March | Never drift anchor to28 |
Confirmed 29 November 2026: monthly dates clamp to the last day in short months and return to their original day later. Stopping applies after real local today, retaining today, historical and completed occurrences plus individually edited future occurrences. A stopped series has no restart action in this increment; users may create a new series. Existing one-off tasks remain one-off; repetition is chosen when creating a new task.
</frozen-after-approval>

## Code Map

- `app/model.js`: `readState`, `readTasks`, `validateTask`, `addTask`, `changeTask`, `archiveCompleted` currently use concrete task arrays. Extend validation and mutations without dropping existing fields; stale comparison is currently a full task snapshot. `dateKey`, `validDate`, `monthDays` supply local-date rules. `conflictingIds`, `upcomingGroups`, `pastUnfinishedTasks` operate on resolved tasks.
- `app/main.js`: `load` and `persist` assign the task collection; `refreshPastOverview` reads it independently. All must use consistent occurrence resolution. `openEditor` creates the common form and snapshot. `taskCard` shares completion/edit behaviour across surfaces. Mobile `placeDay` moves existing DOM and must keep working without draft recreation.
- `app/styles.css`: extend only form/recurrence information styles; preserve month/desktop fit and the mobile dialog.
- `app/model.test.mjs`, `app/past-unfinished.test.mjs` and browser checks: retain current storage, date, failure and UI contracts while adding recurrence-specific cases.
- Planning source: `../planning-artifacts/epic-8-recurring-tasks.md`, Stories 8.1–8.5. No sprint-status key or earlier completed Epic8 spec exists.

## Tasks & Acceptance

- [x] `app/model.js` — define validated finite series/occurrence identity and exceptions; implement date expansion, individual changes and agreed stopping rule with atomic storage writes.
- [x] `app/main.js` — add repetition controls for new tasks and series information/stop action for occurrences; connect all views and mutations to consistent resolved tasks.
- [x] `app/styles.css` — keep new controls usable on PC and narrow mobile screens.
- [x] `app/recurrence.test.mjs` — verify intervals, anchors, leap/DST boundaries, stable identity, moved/deleted/completed exceptions, stopping, cleanup, stale state and quota failure.
- [x] `app/recurrence-check.mjs` — verify creation/reopening/navigation and independent occurrence actions in calendar, upcoming and past review, on PC and mobile.
- [x] PRD/UX/README and Epic8 — reconcile agreed scope and record checks without claiming unperformed acceptance.

Given a new series, navigating months and reopening must show the same occurrences without duplicates. Given a moved or completed occurrence, other occurrences must retain their original values. Given a stopped series, reopening must not restart it. Given an unsaved mobile form or failed save, its data must survive responsive resizing and error recovery. Given existing single tasks, all established regressions must still pass.

## Implementation Notes

Implemented locally; independent review completed and user acceptance remains separate. Storage retains version 1 single tasks and optional finite series definitions with dated exceptions. Occurrence IDs derive from series ID and original scheduled date, so moving does not recreate the original slot. Exceptions distinguish content edits, completion-only changes, deletion tombstones and records explicitly retained by stopping. A completed future occurrence retained at stop remains recoverable after reopening. Storage writes are atomic and preserve unrelated fields/categories; no read-only projection writes data.

Expansion jumps arithmetically to requested ranges rather than walking from the original start. Each projection accepts at most four ranges of at most 367 inclusive dates; the UI requests the selected month and a 90-day upcoming preview. Materialized exceptions remain available independently of projection ranges. Past pending totals use slot arithmetic plus exceptions, with exact oldest-pending discovery and 90-day dated pages beginning at the oldest pending task. Later occurrences remain available through calendar navigation; no series end is inferred from the preview. Midnight refresh renews the projection without discarding editor DOM.

The implementation adds no dependencies, migration, deployment or background scheduling. Unrelated untracked files were preserved; no commits or pushes were made by the implementation handoff.

## Spec Change Log

- 29 November 2026: implemented the confirmed monthly clamp and stop-after-today choices. Added bounded projection, exact paged history, shared occurrence editor/actions and verification below. Frozen intent was not changed.

## Review Triage Log

All three configured layers ran. Their first temporary-file handoff was unreadable; all were rerun on the same shared diff. Blind floor9 yielded five substantiated findings; edge review repeated two and verification review identified two gaps. Every finding is recorded below.

| Finding | Verdict and evidence | Resolution |
| --- | --- | --- |
| Blind1: far-future conflict missing | Medium: visible concrete tasks could lie beyond projected recurring dates. | Conflict-only date projection now includes their recurring counterparts without widening the visible preview; unit/browser coverage. |
| Blind2: oldest button disabled on empty early page | Medium: previous shared disable condition applied when earliest had advanced beyond that page. | Separate contains-oldest condition; exact forward/back/oldest and completion/move checks. |
| Blind3: pagination focus lost | Medium: focused controls were removed when rebuilding. | Restore corresponding control or safe heading focus; browser assertion. |
| Blind4: missing preview guidance | Medium: notice depended on projected tasks instead of saved series. | Saved-series presence controls notice; future-start browser check. |
| Blind5: quadratic exception lookup | Medium: each exception resolution scanned the entire exception array. | Reused per-series Map and6000-exception operation-count regression, without brittle timing. |
| Edge1: far-future single-task conflicts | Medium, same verified root as Blind1. | Same fix and regression. |
| Edge2: future-start series guidance | Medium, same verified root as Blind4. | Same fix and regression. |
| Gap1: paging assertions only count rows | Medium: wrong dates could pass row-count checks. | Assert exact date boundaries and backward/oldest navigation. |
| Gap2: recurrence rollover not exercised | Medium: existing rollover checks only used single tasks. The suggested removal of explicit load alone would not demonstrate failure because render also loads; the behavioural gap was still real. | Midnight and visibility boundary tests verify renewed projection, storage, draft and focus. |
| Additional targeted-test finding: draft focus on redraw | Medium: preserved editor DOM was reattached without restoring active input. | Restore active editor control after redraw; rollover regression verifies focus. |

No review findings remain deferred. Physical Android and broader user acceptance remain separate planned work.

## Verification

29 November 2026, Windows, Node.js 24.22.3, Edge Chromium 158.0.4370.33, local server on port 5173. Browser checks used isolated temporary profiles and fictional localStorage, with the supplied Playwright module and msedge channel. Restricted Edge launch failed with access denied; the authorised isolated launch succeeded with escalation.

- Existing model/appearance/holiday/past suites: 26 tests passed; recurrence suite: 11 tests passed (37 total). Recurrence cases cover all intervals, DST/year/leap boundaries, monthly anchors, 54-year-ahead read-only projection, stable moved/deleted identities, exact ancient history totals and oldest pending dates, stop/reopen/cleanup, stale writes, corruption and quota failure.
- `recurrence-check.mjs`: passed at 1440px and 390px in Europe/Oslo. Verified creation/reload, missing-date validation, quota failure recovery, unsaved repetition across layout changes, navigation beyond the preview, independent move/delete/completion, failed/successful stop, retained-completion reopening and oldest-first paged past review with exact count and stopping inside the past editor.
- All 20 existing browser checks passed: appearance-acceptance, appearance, browser, categories, category-acceptance, category-edit, completed, description, desktop-fit, grid-image, holidays, nature-appearance, past-actions, past-refresh, past-unfinished, responsive, sidebar, time-picker, timetable and undated.
- Post-review regression: all 37 unit tests passed. Added explicit conflict-date projection, 6000-exception lookup coverage, exact pagination dates/focus and midnight/visibility draft preservation. All review findings were fixed before completion.
- Physical Android touch/keyboard acceptance, Epic 5/7 outstanding acceptance, external user trials and deployment remain unperformed. Automated mobile viewport checks do not replace them.

### Implementation handoff decisions
The user confirmed both outstanding choices and said yes to proceeding. No further approval needed for routine engineering. Preserve the existing unrelated untracked files. Use plain JS and browser-local storage, no dependencies/deployment. Implement a finite query/preview strategy for endless recurrence, with clear range/load-more UI where needed; navigating to later months must still show occurrences. Never silently cap a series or discard older pending occurrences. Distinguish ordinary mutations from a materialized exception so checkbox completion alone does not incorrectly count as a content edit when stopping. Past completed history and explicit content edits must survive stop. Read-only projection must not write or grow storage. Tests must include recurrence far beyond the first preview, moved exceptions, deletion persistence, stop preservation, and save failures. Run existing regressions using Edge isolated profiles (PLAYWRIGHT_MODULE C:/Users/mgjen/AppData/Local/OpenAI/Codex/runtimes/cua_node/db1cc9e06a6c48d6/bin/node_modules/playwright, channel msedge); local server may already run on5173. Browser launch may need escalation. Do not use the user's browser data. Do not push. Do not commit while implementation is under review; root handles review and final local commits/logs.
