---
title: 'Epic 9 task search'
type: 'feature'
created: '2026-12-05'
status: 'draft'
route: 'dispatch'
baseline_commit: 'd3240aff7057bf9b51cfa99641f81e5826a39ea9'
review_loop_iteration: 0
---

<frozen-after-approval>
## Intent

Users need to find a task without remembering its calendar date. Epic 9 adds local text search across task titles and descriptions, including access to completed tasks. The user authorised starting this epic on 5 December 2026. Search presentation, default completion scope and recurrence presentation are open choices below, not approved requirements.

## Boundaries & Constraints

Always preserve browser-local storage, existing task identities, category names/colours, independent recurring occurrences, failed-save drafts and stale-write protection. Search must work on PC and Android-sized screens without losing the month view or modifying saved appearance. Searching itself must never create occurrences, change tasks or grow storage. Surface storage failures separately from an empty result.

Never add a remote search service, AI, account, cloud synchronisation or background job. Do not change repetition rules, stop semantics, task deletion or completion behaviour. Outstanding physical Android testing and Epic 5 user trials remain separate; starting search does not close those checks. No deployment or push is part of this task.

## I/O & Edge-Case Matrix

| Scenario | Input/state | Expected behaviour | Error handling |
| --- | --- | --- | --- |
| Text match | A title or description contains entered text | Return the matching task with its identity intact | No storage write |
| Undated task | Matching saved task has no date | It remains discoverable with a clear undated label | Do not invent a date |
| Completed record | Matching completed task, including tidied records | Available according to the selected completion scope | Do not reopen it automatically |
| Recurrence | Endless series and moved/deleted exceptions | Apply the chosen recurrence presentation, preserve exception identity | Never expand an infinite history/future or silently claim a partial list is complete |
| Open draft | User navigates from a result while editing | Retain established discard protection and failed-save recovery | Do not replace a draft silently |
| Invalid saved data | Existing storage cannot be read | Show a readable error | Never replace corrupt data with an empty store |
</frozen-after-approval>

## Open Questions

1. Entry and presentation: compact Søk button opening a separate results window (recommended; preserves calendar height), or a permanent field with results below the calendar (more visible, takes page space).
2. Completion scope: default all tasks with an unfinished-only option (recommended; useful when the user does not remember status), or default unfinished with an explicit include-completed option.
3. Recurrence: group recurring results by activity and expand to choose a date (recommended; less repetition), or list individual dated occurrences within a visibly selected period (direct dates, more rows). This choice must be resolved before the finite query design and acceptance criteria are completed.

## Code Map

- `app/index.html`: shell, compact calendar header and action controls; add the chosen entry/results surface with accessible labels.
- `app/main.js`: `render`, `canLeave`, `openEditor`, `taskCard`, `drawCompleted`, `redrawPreservingEditor` and storage events own task views and draft protection. Reuse task opening and persist paths; do not invent a separate editor or bypass expected snapshots. The normal task projection covers selected month plus a 90-day preview and cannot be treated as the whole searchable collection.
- `app/model.js`: `readState`, `resolveTasks`, finite series definitions and exceptions expose the source of truth. Implement pure matching/query behaviour here or in a narrowly scoped module, depending on the chosen recurrence model. No search write path.
- `app/styles.css`: retain compact desktop layout, mobile breakpoints, touch targets and readable custom backgrounds.
- `app/server.mjs`: explicit asset allowlist; if implementation introduces a module it must be served here too. No new dependencies needed.
- Planning: `epics-and-stories-overview.md`, Epic 9; `epic-9-context.md` supplies the focused requirements and existing constraints.

## Tasks & Acceptance

- [ ] `app/model.js` and `app/search.test.mjs`: implement and verify finite matching once recurrence decisions are settled.
- [ ] `app/index.html`, `app/main.js`, `app/styles.css`: implement the agreed entry, results, completion option and task navigation without replacing existing task editing.
- [ ] `app/search-check.mjs`: exercise PC/mobile search, undated/completed records, recurring exceptions, keyboard focus, stale results and unsaved drafts using isolated fictional data.
- [ ] PRD, UX, README and Epic 9 stories: record agreed behaviour and verification, with truthful remaining acceptance status.

Given an ordinary task outside the selected month, when its title matches, then search can find it without changing the calendar's stored tasks. Given a tidied completed task, when completed results are included, then the task remains discoverable. Given a result opened for editing, when saving fails, then the draft is retained by the existing editor. Detailed recurrence and presentation criteria must be added after the user answers; this draft is not ready for development.

## Implementation Notes

Planning investigation only. Existing unrelated untracked files are left untouched. The intended footprint is the model, main UI, HTML/CSS, dedicated search tests and planning documentation. No irreversible actions are proposed. Case-insensitive literal substring matching with trimmed query text is a proposed simple baseline; no regular-expression execution or HTML interpolation. Category-independent searching is proposed so hidden categories do not conceal a sought task; confirm any additional visible behaviour in the final reviewable plan.

## Spec Change Log

## Review Triage Log

## Verification

Planned: pure matching tests and the existing 37 unit tests, followed by isolated search checks at desktop and mobile widths and relevant existing regression suites. Verify empty input, no matches, Norwegian characters, literal special characters, renamed categories, corrupt storage, moved/deleted recurring occurrences and status refresh. No search tests have run yet because implementation is awaiting the choices above.
