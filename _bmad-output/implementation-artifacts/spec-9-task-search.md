---
title: 'Epic 9 task search'
type: 'feature'
created: '2026-12-05'
status: 'done'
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

- [x] `app/model.js` and `app/search.test.mjs`: implement finite matching, grouped series, nearest valid matching date and monthly expansion; verify exceptions, stopped series and no writes.
- [x] `app/index.html`, `app/main.js`, `app/styles.css`: implement the agreed entry, results, completion option and task navigation without replacing existing task editing.
- [x] `app/search-check.mjs`: exercise PC/mobile search, undated/completed records, recurring exceptions, keyboard focus, stale results and unsaved drafts using isolated fictional data.
- [x] PRD, UX, README and Epic 9 stories: record agreed behaviour and verification, with truthful remaining acceptance status.

Given an ordinary task outside the selected month, when its title matches, then search finds it without changing stored tasks. Given a tidied completed task, when completed results are included, then it remains discoverable. Given a result opened for editing, when saving fails, then the existing editor retains the draft. Given a matching series starting years ahead, when searching, then its group is found without walking through every intervening day. Given a moved, deleted or stopped occurrence, when inspecting dates, then the existing occurrence rules apply. Given mobile or PC layouts, when opening and closing search, then focus and task drafts remain usable. Given changed data in another tab, when selecting a stale result, then reread and safely refresh or report that it no longer exists.

## Implementation Notes

Approved by the user on 5 December 2026: build and test. No irreversible actions. Preserve unrelated untracked files. Match literal substrings after Unicode NFC normalization, case folding and trimming; preserve Norwegian letters, and never execute regex or interpolate HTML. Sort root results by Norwegian title with stable identity tie-breaking; dated children chronologically. Render at most 50 root rows per page with explicit navigation. Use slot arithmetic plus finite exception inspection for series existence and nearest-date discovery, then resolve one month at a time. Do not scan years of virtual occurrences. Completed-only history is finite exceptions; template matches must not override changed occurrence text. Retain query/filter in memory only. No new dependencies.

## Spec Change Log

## Review Triage Log

All three independent layers completed. The shared ignored workspace diff was used because per-process temporary paths are not reliably readable across agents. Blind floor: 8 from 60.74 kB. Every filed finding is classified below before grouping.

| Finding | Verdict and evidence | Disposition |
| --- | --- | --- |
| B1: focus lost on storage refresh | Medium: drawSearch replaces focused result/month nodes; the storage listener restores none. | Patch: retain identity/control focus, query fallback; browser coverage. |
| B2: monthly stepping can take many clicks | Low: distant secondary exceptions require many steps, but all dates remain reachable and nearest initial matching date works. The approved picker uses previous/next controls and does not require a direct month input or next-match action. | Reject added navigation complexity for the unusual widely separated-exceptions case; no accessibility claim of direct date jumping. |
| B3: incomplete Unicode case folding | Low: lowercase plus two folds does not equate ligature ﬀ with ff. Norwegian case/NFC matching works; general Unicode expansion would need extra mapping/normalization and regression scope. | Reject broader folding implementation for rare ligature input; document precise matching limitation in app README. |
| B4: many undated exceptions produce many child buttons | Low: all saved matching undated exceptions are shown, but no virtual infinite list is expanded. Root pagination does not promise child pagination. Reaching thousands requires individually edited undated occurrences. | Reject extra subsection paging/state complexity for this unusual volume. |
| B5: month navigation lacks browser assertions | Medium: helper tests and initial expansion would pass if month-button state updates broke. | Patch tests for previous/next, actual dated identities, retained state and year limits. |
| B6: mobile draft test invokes inert Search programmatically | Medium verification gap: forced click covers interference, not the physically accessible path while the day dialog is open. No requirement makes background controls accessible through a modal. | Patch test coverage of real close/refuse/accept/search/editor flow; retain forced-event test as supplementary only. |
| B7: current session logs still describe planning | Low: logs intentionally await final implementation outcome but are stale in the review snapshot. | Patch during final session logging, with completed implementation versus outstanding user acceptance. |
| B8: session plan link wrong relative depth | Low: .logs/matthew needs three parent segments to reach repository root. | Direct correction in final session logging. |
| E1: same focus loss on other-tab update | Medium: same demonstrated detached active-node defect as B1. | Same focus patch and tests. |
| V1: month navigation regression gap | Medium: reviewer searched existing suites; none exercised search month navigation. | Same test patch as B5, exact result identities after both directions. |

B1/E1 and B5/V1 share roots; other rows remain independent. No intent change or public interface addition is needed for the retained patches. User acceptance and physical Android remain pending.

## Verification

5 December 2026: all 43 unit tests pass (37 existing plus six search tests). Isolated Edge search checks pass at 1440px and 390px, covering blank/no matches, Norwegian/literal special characters, renamed categories and independence from the calendar filter, archived/completed inclusion, unfinished-only filtering, root pagination, moved and undated exceptions, effective-date editor navigation, Escape/focus/query retention, failed-save drafts, refused/accepted draft discard, stale selection and corrupt storage. Exact serialized storage is unchanged by search/browsing. Unit checks additionally cover deleted/stopped-away exceptions, all-completed groups, monthly clamping, far-future series, nearest-date tie preference and stable Norwegian ordering. Recurrence, desktop-fit and responsive browser regressions pass. Search screenshots: ignored app/test-results/search-1440.png and search-390.png; mobile screenshot visually inspected. Independent review completed; user acceptance remains pending; physical Android keyboard/touch and Epic 5 trials are not claimed. No deployment or push.

## Implementation handoff coordination

Implement and verify without committing or pushing; the parent handles independent review and final commits/session log. Preserve unrelated untracked files. Use isolated fictional browser data. Browser checks use Edge via PLAYWRIGHT_MODULE=C:/Users/mgjen/AppData/Local/OpenAI/Codex/runtimes/cua_node/db1cc9e06a6c48d6/bin/node_modules/playwright and may need an escalated launch. Start app/server.mjs if localhost:5173 is not running. Do not change the frozen intent. Save useful test outputs under ignored app/test-results, not per-process temporary paths which are inaccessible across calls.

### Post-review verification

All 43 unit tests passed again. Updated search browser checks passed on PC (1440px) and mobile (390px), including native second-tab refresh, focus retention/fallback, input selection retention, exact month navigation identities/order, year bounds and the actual mobile close/discard/search path. Desktop and mobile screenshots were inspected. The root retained the frozen approved intent verbatim. Minor unusual-input/volume limitations were triaged explicitly above; no unresolved medium/high findings remain. Session logging will close the implementation item and retain user acceptance separately.

Final post-patch browser regression: search, browser, past-actions, recurrence, desktop-fit and responsive checks all passed (six suites). Final diff whitespace checks passed; no runtime changes followed verification.
