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

Users need to find a task without remembering its calendar date. Epic 9 adds local text search across task titles and descriptions, including completed tasks. Confirmed 5 December 2026: a small Søk button opens a separate results window; both unfinished and completed tasks appear by default with an unfinished-only option; recurring activities appear as grouped results which open to choose a date.

The following detailed interaction completes the proposed plan for approval: place Søk with the existing calendar action controls. Focus the input on opening; update results while typing. Search all categories independently of the calendar filter. Show title, category name, date/time or Uten dato, and completion status. Empty input asks the user to type; no matches has its own message. Close/Escape returns focus to Søk. Selecting an actual task closes search and opens the existing task editor at its date (or the undated area), retaining the query for reopening. Opening search respects any unsaved task draft.

Show each matching recurring activity once, labelled with its frequency and stopped state, and an expandable month picker with previous/next controls. Its dated list shows only matching occurrences in that month. Start at the nearest matching date to today, preferring future dates on ties; allow earlier and later months. Individually changed matching occurrences must lead to their effective date even when their template does not match. An undated changed occurrence is accessible in a separate undated subsection. A group requires at least one surviving match; a deleted or stopped-away occurrence is never a result. Label grouped result counts as activities, not occurrence counts.

## Boundaries & Constraints

Always preserve browser-local storage, existing task identities, category names/colours, independent recurring occurrences, failed-save drafts and stale-write protection. Search must work on PC and Android-sized screens without losing the month view or modifying saved appearance. Searching itself must never create occurrences, change tasks or grow storage. Surface storage failures separately from an empty result.

Never add a remote search service, AI, account, cloud synchronisation or background job. Do not change repetition rules, stop semantics, task deletion or completion behaviour. Outstanding physical Android testing and Epic 5 user trials remain separate; starting search does not close those checks. No deployment or push is part of this task.

## I/O & Edge-Case Matrix

| Scenario | Input/state | Expected behaviour | Error handling |
| --- | --- | --- | --- |
| Text match | A title or description contains entered text | Return the matching task with its identity intact | No storage write |
| Undated task | Matching saved task has no date | It remains discoverable with a clear undated label | Do not invent a date |
| Completed record | Matching completed task, including tidied records | Included by default; exclude with unfinished-only choice | Do not reopen it automatically |
| Recurrence | Endless series and moved/deleted exceptions | One group per series; expand to month dates, preserving exception identity | Never expand an infinite history/future or silently claim a partial list is complete |
| Open draft | User navigates from a result while editing | Retain established discard protection and failed-save recovery | Do not replace a draft silently |
| Invalid saved data | Existing storage cannot be read | Show a readable error | Never replace corrupt data with an empty store |
</frozen-after-approval>

## Code Map

- `app/index.html`: shell, compact calendar header and action controls; add the chosen entry/results surface with accessible labels.
- `app/main.js`: `render`, `canLeave`, `openEditor`, `taskCard`, `drawCompleted`, `redrawPreservingEditor` and storage events own task views and draft protection. Reuse task opening and persist paths; do not invent a separate editor or bypass expected snapshots. The normal task projection covers selected month plus a 90-day preview and cannot be treated as the whole searchable collection.
- `app/model.js`: `readState`, `resolveTasks`, finite series definitions and exceptions expose the source of truth. Implement pure search helpers here, reusing occurrence resolution and slot arithmetic. No search write path or server change needed.
- `app/styles.css`: retain compact desktop layout, mobile breakpoints, touch targets and readable custom backgrounds.
- `app/server.mjs`: explicit asset allowlist; if implementation introduces a module it must be served here too. No new dependencies needed.
- Planning: `epics-and-stories-overview.md`, Epic 9; `epic-9-context.md` supplies the focused requirements and existing constraints.

## Tasks & Acceptance

- [ ] `app/model.js` and `app/search.test.mjs`: implement finite matching, grouped series, nearest valid matching date and monthly expansion; verify exceptions, stopped series and no writes.
- [ ] `app/index.html`, `app/main.js`, `app/styles.css`: implement the agreed entry, results, completion option and task navigation without replacing existing task editing.
- [ ] `app/search-check.mjs`: exercise PC/mobile search, undated/completed records, recurring exceptions, keyboard focus, stale results and unsaved drafts using isolated fictional data.
- [ ] PRD, UX, README and Epic 9 stories: record agreed behaviour and verification, with truthful remaining acceptance status.

Given an ordinary task outside the selected month, when its title matches, then search finds it without changing stored tasks. Given a tidied completed task, when completed results are included, then it remains discoverable. Given a result opened for editing, when saving fails, then the existing editor retains the draft. Given a matching series starting years ahead, when searching, then its group is found without walking through every intervening day. Given a moved, deleted or stopped occurrence, when inspecting dates, then the existing occurrence rules apply. Given mobile or PC layouts, when opening and closing search, then focus and task drafts remain usable. Given changed data in another tab, when selecting a stale result, then reread and safely refresh or report that it no longer exists.

## Implementation Notes

Planning only; awaiting final plan approval. No irreversible actions. Preserve unrelated untracked files. Match literal substrings after Unicode NFC normalization, case folding and trimming; preserve Norwegian letters, and never execute regex or interpolate HTML. Sort root results by Norwegian title with stable identity tie-breaking; dated children chronologically. Render at most 50 root rows per page with explicit navigation. Use slot arithmetic plus finite exception inspection for series existence and nearest-date discovery, then resolve one month at a time. Do not scan years of virtual occurrences. Completed-only history is finite exceptions; template matches must not override changed occurrence text. Retain query/filter in memory only. No new dependencies.

## Spec Change Log

## Review Triage Log

## Verification

Planned: pure matching tests and existing 37 unit tests, then isolated search checks at desktop/mobile widths and relevant regressions. Cover empty input, no matches, Norwegian/special characters, renamed categories, corrupt storage, grouped moved/deleted/undated exceptions, ended series, all-completed groups, distant dates, pagination, stale results and unchanged storage after reads. Search implementation and tests have not started.
