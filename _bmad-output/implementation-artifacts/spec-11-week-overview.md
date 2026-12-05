---
title: 'Epic 11 week overview'
type: 'feature'
created: '2026-12-05'
status: 'draft'
route: 'dispatch'
baseline_commit: 'a85d83e7e6b260b297a5ff1fbd1d812f2fc492b6'
review_loop_iteration: 0
context:
  - '_bmad-output/implementation-artifacts/epic-11-context.md'
---

<frozen-after-approval>
## Intent

Add a week overview so the user can inspect timed activities and busy days with more space. Switch between month and week using the same saved tasks. The user authorised starting Epic 11; desktop and mobile presentation remain open choices below.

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

## Open Questions

1. Desktop presentation: seven-column time grid with times down the page (recommended) versus seven daily cards with time-sorted tasks. This determines spatial scheduling versus a simpler agenda.
2. Mobile presentation: vertically stacked day agendas (recommended) versus the desktop time grid with horizontal scrolling. Existing mobile month view stays unchanged.

## Code Map

- `app/main.js`: `shown`, `taskRanges`, `render`, `navigate`, `taskCard`, expanded-day rendering, `openEditor`, `redrawPreservingEditor` and responsive node movement. Current recurrence projection is month-based; week range must include both months at boundaries. Navigation currently increments months. Reuse existing task cards/actions and draft guards, but inspect editor host/focus handling before adding the new surface.
- `app/model.js`: date arithmetic, recurrence projection, time ordering, conflicts and holiday data. Keep local calendar semantics and finite series definitions. Add pure week-date helpers only where useful.
- `app/index.html`, `app/styles.css`: calendar header/navigation and responsive calendar surface. Month's seven-column mobile layout and PC fit are existing contracts.
- `app/restore-storage.js`: `calendarStorage`, `calendarWrite`, `refreshStorage` maintain the shared coherent view. Week rendering must use the same model/storage boundary.

## Tasks & Acceptance

- [ ] Resolve layout choices and finish small numbered stories and detailed acceptance criteria before implementation.
- [ ] `app/model.js`, `app/week.test.mjs`: week date/range helpers with month/year/DST boundary coverage.
- [ ] `app/main.js`, `app/index.html`, `app/styles.css`: view switch, week navigation and selected layouts; reuse tasks/actions without losing drafts.
- [ ] `app/week-check.mjs`: desktop/mobile rendering and editing, recurrence boundaries, filters/completion, conflicts, drafts and cross-tab checks.
- [ ] PRD, UX, epic overview and README: document the selected behaviour and actual verification.

Given a task in the displayed week, switching views must preserve its identity and saved values. Given a week spanning two months, all seven dates and matching recurring occurrences must remain available. Detailed layout acceptance awaits the two choices above; this draft is not ready for implementation.

## Implementation Notes

Investigation only. No app changes. One cohesive user goal, no irreversible action or deployment; expected footprint is rendering/navigation, pure date helpers, tests and documentation. Monday-first convention already exists. Keep month as initial view and reuse existing date/time entry rules. Resolve presentation before selecting editor placement and week scrolling behaviour.

## Spec Change Log

## Review Triage Log

## Verification

Planned: all existing unit tests plus week boundary tests, isolated fictional-data week browser checks at 1440/390px, relevant task/recurrence/search/appearance and responsive regressions. Physical Android acceptance remains separate.
