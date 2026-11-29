---
title: Rounded and separated calendar day cards
created: 2026-11-29
type: feature
status: done
route: oneshot
---

<frozen-after-approval>
## Intent

Implement the approved rounded-card sketch: noticeably rounder day corners, small gaps between days, softer borders and shadows. Preserve seven columns and every week; maintain the first-screen PC month fit, independent image/colour settings and all task workflows. Test the result, including task entry/edit/completion, day view, past-task review and appearance settings. No publication or mobile workflow redesign.
</frozen-after-approval>

## Implementation Notes

Small reversible CSS-only visual change, no intent gaps or irreversible actions. Reuse current month-grid/week markup, day handlers and height budget. Account for 6px gutters and 4px grid padding in available desktop row height. Preserve custom day colours and continuous grid photo; no data/schema change. Existing unrelated untracked files remain untouched. Extend desktop-fit coverage to measure actual card gaps and corners. Run existing relevant browser suites and unit tests, inspect a screenshot and independent review before completion.

## Verification

26 unit tests passed and 11 browser suites passed: browser, desktop-fit, timetable, sidebar, completed, category-acceptance, past-actions, appearance-acceptance, grid-image, nature-appearance and holidays. Coverage includes CRUD, persistence, stale writes and failed saves, time conflicts, completion/cleanup, category changes, past review actions, independent images and appearance reset, holidays, desktop fit and visible gutters. Inspected a six-week 1366x768 screenshot with dense tasks and past notice. User visual acceptance and broader Epic 5 manual checks remain pending.

Three older browser assertions needed reconciliation with the previously approved compact month: category detail is checked through its accessibility description; tasks beyond the two previews are opened through Vis mer; photo cards now intentionally have a 12% white surface rather than zero opacity. Restored stable Rediger-plus-title accessible button names and exposed extended time/category detail through aria-description, retaining tooltips. No task behavior or data format changed.

## Review Triage Log

- Medium, patched: the outer card shadow initially replaced today's inset outline due to CSS specificity. Added an explicit combined today shadow and a computed-style regression assertion; verified visually.

Independent review found this same issue; no other substantiated defects or configured review layers. No push or deployment.
