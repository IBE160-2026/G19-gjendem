---
title: 'Cautious calendar rendering cleanup'
type: 'refactor'
created: '2026-12-06'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

Perform a small, behaviour-preserving code cleanup before adding further features. Reduce duplicated calendar selection logic and make dependencies easier to read, while preserving the existing month/week/day interface, categories, ordering, completed/archived behaviour and saved data. Do not redesign, migrate data or deploy.

</frozen-after-approval>

## Implementation Notes

- Baseline: `3197bf3dff0d6b900536a3b3a050c2d2ac98e2de`. Existing unrelated untracked files are preserved. The active main branch contains the preceding documentation/acceptance work.
- No unresolved user-visible decisions or irreversible actions. Small footprint: `app/main.js`, this record and the architecture description. No new runtime module or dependency.
- Code map: `drawMonth`, `drawWeek` and `drawDay` each filter `visibleTasks()` by date and `!archived`, then sort a new array with `byTime`. Introduce one local `tasksForDate(date)` helper; keep invocation timing and rendering unchanged. Consolidate the five imports from `model.js` into one readable multiline declaration without changing imported bindings.
- Preserve category filtering through `visibleTasks`, include completed tasks until archived, and never sort the shared task collection in place. Leave recurrence projection, storage coordination, editor state and distinct undated/completed/sidebar rules untouched.
- Verification: baseline 57 unit tests passed. After the edit run the same unit suite, local week/timetable checks and the ten-task acceptance check against localhost, not the unchanged published deployment. Existing checks cover filtering, ordering, completion/cleanup, recurrence, editing, persistence and mobile layouts. No new tests that merely mirror the helper.
- Delivered exactly the three shared date selections and grouped imports in `main.js`; all existing imported bindings remain used. Architecture notes now describe the helper and unchanged module boundaries.
- Verification completed 6 December: `node --test app/*.test.mjs` passed 57/57 both before and after the edit. With the local server running and `PLAYWRIGHT_MODULE` set as documented in `app/README.md`, `node app/week-check.mjs` passed at 1440/390px and `node app/timetable-check.mjs` passed. In PowerShell, `$env:ACCEPTANCE_URL='http://localhost:5173'; node app/acceptance-check.mjs` passed at 1440/390px. `git diff --check` passed. No app tests were modified to obtain these results.
- The first browser attempt could not connect to the server started in a different execution environment. Restarting the server in the browser-test environment resolved the connection; the full sequence then passed. This was an environment failure, not an application test failure.
- Scope remains intentionally small; no new runtime dependencies, public API, storage schema, layout change or publication. Existing physical-device/user acceptance remains open.

## Review Triage Log

- Low, addressed: reviewer requested exact verification commands and actual results, because the acceptance script defaults to production and `npm test` only runs the model tests. Recorded the explicit localhost override and complete Node test command above; all reported results are actual local runs. No claim was made that `npm test` ran the whole suite.
- Low, addressed: architecture update was listed in planned footprint but not yet delivered when reviewed. The architecture file now records the shared selection helper and unchanged module boundaries. No runtime defect was identified by the independent review; nothing deferred from this cleanup.
