---
title: 'Epic 8 recurring tasks'
type: 'feature'
created: '2026-11-29'
status: 'draft'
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
| Stop | Explicit stop request | Explain and confirm affected future range; retain history | Cutoff policy remains an open question below |
</frozen-after-approval>

## Open Questions

1. Monthly day absent from a month: clamp to the last day and return to the original anchor in longer months, or skip that month? Question sent; answer required before coding this rule.
2. Stop policy: proposed cutoff after today, retaining today's, past, completed and individually edited future occurrences; alternative is a user-selected cutoff date. Question sent; answer required before implementing stop.

## Code Map

- `app/model.js`: `readState`, `readTasks`, `validateTask`, `addTask`, `changeTask`, `archiveCompleted` currently use concrete task arrays. Extend validation and mutations without dropping existing fields; stale comparison is currently a full task snapshot. `dateKey`, `validDate`, `monthDays` supply local-date rules. `conflictingIds`, `upcomingGroups`, `pastUnfinishedTasks` operate on resolved tasks.
- `app/main.js`: `load` and `persist` assign the task collection; `refreshPastOverview` reads it independently. All must use consistent occurrence resolution. `openEditor` creates the common form and snapshot. `taskCard` shares completion/edit behaviour across surfaces. Mobile `placeDay` moves existing DOM and must keep working without draft recreation.
- `app/styles.css`: extend only form/recurrence information styles; preserve month/desktop fit and the mobile dialog.
- `app/model.test.mjs`, `app/past-unfinished.test.mjs` and browser checks: retain current storage, date, failure and UI contracts while adding recurrence-specific cases.
- Planning source: `../planning-artifacts/epic-8-recurring-tasks.md`, Stories 8.1–8.5. No sprint-status key or earlier completed Epic8 spec exists.

## Tasks & Acceptance

- [ ] `app/model.js` — define validated finite series/occurrence identity and exceptions; implement date expansion, individual changes and agreed stopping rule with atomic storage writes.
- [ ] `app/main.js` — add repetition controls for new tasks and series information/stop action for occurrences; connect all views and mutations to consistent resolved tasks.
- [ ] `app/styles.css` — keep new controls usable on PC and narrow mobile screens.
- [ ] `app/recurrence.test.mjs` — verify intervals, anchors, leap/DST boundaries, stable identity, moved/deleted/completed exceptions, stopping, cleanup, stale state and quota failure.
- [ ] `app/recurrence-check.mjs` — verify creation/reopening/navigation and independent occurrence actions in calendar, upcoming and past review, on PC and mobile.
- [ ] PRD/UX/README and Epic8 — reconcile agreed scope and record checks without claiming unperformed acceptance.

Given a new series, navigating months and reopening must show the same occurrences without duplicates. Given a moved or completed occurrence, other occurrences must retain their original values. Given a stopped series, reopening must not restart it. Given an unsaved mobile form or failed save, its data must survive responsive resizing and error recovery. Given existing single tasks, all established regressions must still pass.

## Implementation Notes

Investigation only; no application code changed. Footprint spans storage model, editor/view integration and tests, so this is not a small one-shot change. No deployment or destructive migration is authorised. Finish the two product decisions and detailed query/exception design before moving to ready-for-dev.

## Spec Change Log

## Review Triage Log

## Verification

Run recurrence unit/browser checks once created, existing model/appearance/holiday/past tests and shared browser regressions. Use isolated fictional data, never the user's browser storage. Record test environment and actual results; physical device acceptance remains distinct.
