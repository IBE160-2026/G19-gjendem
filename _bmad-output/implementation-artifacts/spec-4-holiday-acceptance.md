---
title: Final acceptance of Norwegian holidays
created: 2026-11-29
type: chore
status: done
route: oneshot
---

<frozen-after-approval>
## Intent

Finish Epic 4 / FR-16 verification for the delivered 12 named holidays, correct fixed/Easter-relative dates, coinciding names, Norwegian flag, year coverage and normal task handling. Register the user's acceptance of Story 3.5 and reconcile outdated Epic 4 planning. Fix small defects exposed by checks; do not add holiday sets, mobile layout, AI or publication.
</frozen-after-approval>

## Implementation Notes

No intent gaps or irreversible actions. Reuse model.js holiday calculations, holidays.test.mjs, holidays-check.mjs and desktop-fit-check.mjs. Existing model tests cover dates, Sunday/bounds and supported-year invariants; extend browser coverage for outside-range notices and year boundaries. Source fixtures rechecked against Time and Date's own Norway 2026 and 2027 tables; USNO direct fetch timed out, so do not claim a fresh algorithm-source revalidation. Preserve unrelated untracked files. Review, document evidence and commit locally only.

## Verification and review

26 unit tests and holiday/desktop-fit browser suites passed. The holiday screenshot was visually inspected. Both coverage boundaries now retain a visible explanation, permit opening the task editor and return to supported holidays without changing stored records. Boundary tests open/cancel the editor; they do not claim a new out-of-range save test. Existing ordinary task saves on supported holiday dates are covered.

Independent review inspected code/tests and found no substantiated actionable findings; it did not rerun browsers. No other review layers configured. The previously identified desktop hint-hiding regression was corrected. See epic-4-acceptance.md for sources, scope and acceptance evidence. Story 3.5 user visual approval is recorded. No remote publication.
