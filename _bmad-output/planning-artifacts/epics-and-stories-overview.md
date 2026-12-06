---
title: Smart To-Do — remaining epics and stories
created: 2026-10-13
updated: 2026-12-06
status: approved-overview
---

# Epics and stories — current status

This is the current delivery overview, reconciled on 6 December 2026. It began with the six-epic plan approved on 13 October; later approved extensions retain their IDs and dated scope below. Implementation evidence is in the linked specs/acceptance records. The older detailed `epics.md` is a historical planning snapshot, not a competing current backlog.

| Epic | Current status | Remaining acceptance/work |
| --- | --- | --- |
| 1 — Past unfinished tasks | Implemented, locally accepted | Included in calendar-wide trials |
| 2 — Categories | Implemented, locally accepted | Included in calendar-wide trials |
| 3 — Appearance | Implemented, locally accepted; 3.5 visually approved | Browser zoom and overall usability checks |
| 4 — Holidays | Implemented, locally accepted | Included in calendar-wide trials |
| 5 — Calendar acceptance | Automated ten-task run passed | Two external users, human acceptance and clean-environment startup |
| 6 — AI | Deferred; provisional stories only | Provider, costs, credentials, test mode and live evaluation after calendar acceptance |
| 7 — Responsive layouts | 7.1–7.4 implemented; automated 7.5 checks recorded | Physical Android Chrome touch/keyboard/rotation |
| 8 — Recurrence | Implemented and automatically checked | User/device acceptance |
| 9 — Search | Implemented and automatically checked | User/device acceptance |
| 10 — Backup | Implemented and automatically checked; user confirmed download/preview | User restore trial and physical Android file handling |
| 11 — Week view | Implemented and automatically checked | User/device acceptance |

Code through Epic 11 was pushed on 5 December; documentation, acceptance evidence and a small code cleanup were pushed on 6 December. The published ten-task check passed on 6 December; after cleanup, 57 unit tests and local week, timetable and ten-task browser checks passed. See [cleanup evidence](../implementation-artifacts/spec-cautious-calendar-cleanup.md) and the [process index](../../PROCESS.md). These checks do not establish physical-device or external user acceptance.

Complete calendar acceptance, including the approved extensions, before implementing AI. [PRD](prds/prd-smart-to-do-2026-09-27/prd.md) owns requirements; [implemented architecture](architecture/smart-to-do.md) describes current technical boundaries. Historical decision dates below are retained deliberately.

## Epic 1 — Review past unfinished tasks

**Status — 23 November 2026:** Stories 1.1–1.4 complete and locally accepted. See [acceptance evidence](../implementation-artifacts/epic-1-acceptance.md). Calendar-wide acceptance and external user trials in Epic 5 remain pending.

- **1.1 Opening notice:** When the calendar opens, show a notice with the count of unfinished tasks dated before today, if any exist. This is an in-app notice, not an operating-system notification or background reminder. Today's tasks and undated tasks do not trigger it.
- **1.2 Review window:** Open a large in-app overlay covering nearly the whole screen, showing all relevant tasks together with title, date and category, ordered by task date with the oldest first, with scrolling when necessary. Include "Lagre som utført", "Endre" and an upper-left close cross. Outside clicks and Escape do not dismiss it.
- **1.3 Act on a task:** Let the user change its date or mark it complete. "Endre" opens editing inside the same review window. After saving, return to the updated list while qualifying tasks remain; close only when none remain. Cancelling leaves saved task data unchanged.
- **1.4 Keep unresolved work:** Closing with the cross leaves tasks unchanged and causes a new notice on the next calendar visit if they still qualify. Update the count after changes and remove the notice when none remain. Refresh the count automatically across local midnight or on return after inactivity without opening the large window or interrupting work. Other-tab updates must preserve unsaved editor drafts; defer disruptive view refreshes and retain stale-edit protection.

No additional notices for today's tasks, time conflicts or undated tasks were selected. The large review window and explicit dismissal controls are confirmed. All qualifying tasks appear together in the window. Each task has its own completion/edit actions. The window remains open while tasks remain, updating the list and count after successful saves. It closes when all qualifying tasks are resolved or the upper-left cross is used; closing with the cross preserves unresolved tasks for the next visit.

## Epic 2 — Organise tasks by category

**Status — 23 November 2026:** Stories 2.1–2.3 complete and locally accepted. [Detailed criteria](epics.md#epic-2-organise-tasks-by-category) and [test evidence](../implementation-artifacts/epic-2-acceptance.md) record the combined check.

- **2.1 Filter:** Show tasks for a selected category and restore all categories when the filter is cleared.
- **2.2 Create categories:** Add user-defined task categories.
- **2.3 Edit categories:** Change category names and colours, including the existing default categories.

Category identity is stable across rename/recolour; the original Ellers stays the default. Normal task views follow the filter, while conflicts, cleanup and the past-unfinished review span all categories. Filtering resets on reload and does not modify records.

## Epic 3 — Customise calendar appearance

**Status — 23 November 2026:** Stories 3.1–3.4 and the later approved continuous calendar-grid photo are complete and locally accepted. See [test evidence](../implementation-artifacts/epic-3-acceptance.md) and the detailed criteria in epics.md.

- **3.1 Surrounding background:** Choose a background colour or a personal image around the calendar.
- **3.2 Calendar colour:** Change the background colour of the calendar and day cells.
- **3.3 Retain preferences:** Remember appearance choices when the calendar is opened again.
- **3.4 Reset appearance:** Restore the standard appearance without deleting tasks.
- **3.5 Softer calendar with nature background:** Rounded surfaces, quieter grid lines and a selectable mountain/lake background, preserving existing customisation. [Detailed story](story-3-5-soft-nature-appearance.md). Implemented and locally tested 27 November 2026; user visual acceptance was given on 29 November 2026. See [implementation evidence](../implementation-artifacts/spec-3-5-soft-nature-appearance.md).

Task category colours, red conflict cues and text remain readable. Surrounding and grid photos are independent, use cover cropping, and are processed locally with the documented image limits. Reset removes both photos and restores appearance defaults only; Save is required to retain it. Tasks, categories and their drafts remain unchanged.

## Epic 4 — See Norwegian public holidays

- **4.1 Holiday display:** Show Norwegian public holidays with names and a distinct marking for the selected year, including movable holidays. Allow normal task entry on these dates.

**Status — 29 November 2026:** Story 4.1 complete and locally accepted. Current annual rules cover 12 named holidays for 1900–2099, with Norwegian flags. See [acceptance evidence](../implementation-artifacts/epic-4-acceptance.md). Holidays remain separate from tasks.

## Epic 5 — Make the calendar ready for use

- **5.1 Acceptance run:** Test the complete calendar workflow using ten tasks across the categories, including dated, undated and past unfinished tasks. Record expected and actual results.
- **5.2 External user trials:** Have two other people try the calendar, record difficulties and address the problems found.
- **5.3 Assessor startup:** Verify that another person can start the app and run the documented tests on their own PC using the README.

**Status — 6 December 2026:** The automated ten-task run for 5.1 passed on the published app at desktop and mobile widths; see [expected/actual results](../implementation-artifacts/epic-5-calendar-acceptance.md). Human acceptance remains open. The [two-participant trial guide](../implementation-artifacts/epic-5-user-trials.md) is ready, and the owner can recruit two testers; no participant results have been recorded. Story 5.3 is also pending. Automated checks do not establish completion of external trials or physical Android acceptance.

## Epic 6 — AI assistance after the calendar is complete

The following are provisional stories. Detailed AI planning starts only after Epics 1–5 are complete and the calendar is accepted.

- **6.1 Plan the connection:** Choose an AI service and plan server-side secret storage and a cost limit.
- **6.2 Suggest a category:** Suggest an existing category from task text and let the user accept, change or reject it.
- **6.3 Handle failure:** Keep ordinary task management usable if the AI service fails or gives an unusable answer.
- **6.4 Assessor test mode:** Provide a clearly labelled mode with fixed suggestions, usable without the owner's key or payment.
- **6.5 Evaluate live suggestions:** Use 20 predefined fictional tasks and written criteria; retain the brief's target of at least 16 acceptable suggestions. Test corrections, rejections and failures separately. Fixed test responses do not demonstrate live AI accuracy.

No AI provider, model or implementation has been selected. Free-text interpretation, priority suggestions and summaries remain possible later extensions, not additional approved stories.

## Epic 7 — Adapt the calendar to mobile and larger PC screens

**Status (29 November 2026):** Started at the user's request. Stories 7.1–7.4 implemented locally. Story 7.5 automated responsive checks are recorded; physical Android Chrome touch/keyboard acceptance remains pending. AI remains deferred until calendar acceptance.

- **7.1 Mobile month:** Keep the entire month as the mobile start view, with all seven weekday columns visible. Show up to two shortened task previews per day and the actual remaining count, for example "+3 flere".
- **7.2 Mobile day:** Tapping a day opens a near-full-screen day view with all that day's tasks. Untimed tasks appear above the timetable; closing returns to the month. This presentation applies only on mobile.
- **7.3 Mobile overview:** Place "I dag", "Denne uken" and "Kommende" below the calendar, reached by vertical scrolling rather than a separate drawer.
- **7.4 Preserve PC and use larger screens:** Retain the existing PC layout, left sidebar and in-calendar expanded-day behaviour. Let the calendar use more width on larger PC screens without changing that arrangement.
- **7.5 Screen and interaction checks:** Verify the agreed layouts and task flows on mobile and PC, including touch input and the mobile keyboard. Ensure category colours, holidays, appearance settings, completion and conflict indicators remain usable.

See [Epic 7 details and acceptance criteria](epic-7-responsive-calendar.md). Implementation follows the approved scope and PRD/UX reconciliation. See ../implementation-artifacts/epic-7-verification.md for evidence and remaining device acceptance; no synchronisation features were added.

## Later extensions — approved from 29 November 2026

The user asked to save the following overview to GitHub. Epic 11 received approved desktop/mobile behaviour on 5 December; its numbered stories follow below. Epics 9–10 are also detailed below. The user subsequently authorised Epic 8 first and confirmed monthly/stop semantics, superseding the earlier suggested Android-first/backup-first sequence without closing Epic 5/7 checks. Epic 8 is implemented locally after independent review; user acceptance remains; see its detailed delivery record. Epic 6 remains the existing AI epic and is not duplicated here.

| Epic | User benefit | Delivered scope |
| --- | --- | --- |
| **8 — Recurring tasks** | Enter regular work, family or study activities once. | Daily/weekly/fortnightly/monthly recurrence, individual occurrence changes and explicit stop; implemented locally, review complete, user acceptance pending. |
| **9 — Task search** | Find a task without remembering its date. | Local title/description search, completed filter and grouped monthly recurrence results implemented; user acceptance pending. |
| **10 — Backup and recovery** | Protect browser-local tasks and restore them from a downloaded file. | Whole-calendar JSON export/import including categories and appearance. Explicit replacement after validated preview; recoverable two-store save. No automatic cross-device synchronisation. |
| **11 — Week overview** | See timed activities and busy days with more space. | Same-task month/week switch; seven-column desktop timetable and stacked mobile agendas approved 5 December, implemented locally. |

## Relationship to existing plans (historical overview)

Epics 1–2 complete or extend PRD FR-7/FR-8; Epic 5 supports the existing acceptance targets; Epic 6 retains the deferred intent of FR-9/FR-10. The opening notice, renaming/recolouring categories, appearance customisation and holiday display are newly approved additions from the discussion after the PRD reconciliation. Update the affected PRD/UX requirements before implementing them; do not treat them as already covered by the earlier PRD.

Next: write small, testable acceptance criteria for calendar stories and resolve the noted design decisions. Preserve this overview as the record of agreed scope; do not start AI implementation while the calendar is unfinished.

## Epic 9 — Task search (approved and implemented locally, 5 December 2026)

The approved [search spec](../implementation-artifacts/spec-9-task-search.md) supersedes the earlier open result/filter alternatives. The following breakdown records its delivered work, not additional scope. Independent review is complete; user acceptance remains pending.

- **9.1 Find saved tasks:** Literal NFC/case-folded title/description matching across all dates/categories, including undated and archived completed records. Include completed by default; unfinished-only option. Distinct blank/no-match/read-failure states, current category names and stable identity. No storage writes.
- **9.2 Inspect recurring activities:** One surviving activity group per series; frequency/stopped label, nearest matching effective date with future tie preference, monthly previous/next expansion and undated subsection. Respect edited/deleted/stopped exceptions without scanning virtual years.
- **9.3 Search and navigate safely:** Søk opens a focused responsive results dialog. Norwegian-title ordering and 50-root paging; activity-labelled counts. Close/Escape returns focus; query/filter stay in memory. Reuse existing editor, discard protection, failed-save recovery and stale-write checks. Reread stale selections and refresh other-tab changes.
- **9.4 Verify and accept:** 43 unit tests and isolated Edge search checks at 1440/390px passed, with recurrence regressions passing. User acceptance and physical Android touch/keyboard testing remain open; Epic 5 trials and deployment remain separate.

## Epic 10 — Backup and recovery (approved scope, 5 December 2026)

The approved backup spec supersedes the earlier open import policy: the user chose replacement including categories and appearance. Implementation, independent review and automated verification are complete locally. User acceptance and physical Android checks remain separate.

- **10.1 Download the saved calendar:** versioned UTF-8 JSON with finite tasks/series/exceptions, category identities/overrides and saved colours/photos, including completed/tidied records. Preserve safe compatible task fields; never export a silent empty substitute for corrupt storage.
- **10.2 Preview and explicitly replace:** validate the entire file and JPEGs under a 12 MiB cap; explain task/activity/category counts and appearance, offer download of current state and require Erstatt kalenderen confirmation. No merging; preview/cancel do not write.
- **10.3 Recover consistently:** task→appearance Web Locks, raw preview comparison, durable before-image journal, rollback on all write/commit failures and interrupted-startup recovery. Block normal writes if recovery cannot finish; never guess from a malformed journal. Resolve all drafts and pending image work first.
- **10.4 Verify and accept:** round-trip/replacement, corruption/version/read/quota errors at every step, rollback retry, interrupted startup, stale tabs and responsive desktop/mobile download/import evidence use isolated fictional data. Physical Android, broader user acceptance and complete published-site acceptance remain open; source was pushed on 5 December.

## Epic 11 — Week overview (approved 5 December 2026)

The approved [week spec](../implementation-artifacts/spec-11-week-overview.md) settles the former layout alternatives. Stories 11.1–11.3 and automated verification in 11.4 are implemented and independently reviewed; user acceptance remains open. Month remains the default, including the whole-month mobile layout. No task migration, duplication, drag-and-drop or deployment is included.

- **11.1 Navigation:** Måned/Uke selects an in-memory view. Use the selected day, otherwise the shown date, as anchor. Arrows move one month or seven local days; I dag selects the actual current period. Returning to month uses the anchor's month. Labels describe the mode; supported date boundaries disable unavailable navigation.
- **11.2 Desktop/mobile surfaces:** Desktop uses seven Monday–Sunday columns with aligned hourly rows, an untimed section, exact task times and one shared vertical scroll, initially at noon. Mobile stacks seven chronological day agendas, untimed before timed, with vertical page scrolling. Empty days, today, holiday names/flags and add actions remain visible. Saved colours and grid photos remain supported.
- **11.3 Shared task actions:** Reuse cards, completion, category filters and the day editor. Preserve descriptions, recurrence identities/exceptions and conflicts with filtered-out tasks. Timed add prefills date/start only. Navigation asks before discarding changed drafts; failed/stale saves retain the editor; resize and cached cross-tab refresh preserve its nodes and focus.
- **11.4 Verification:** 57 unit tests and isolated week, recurrence, search, appearance, timetable, backup-boundary, desktop-fit and responsive browser checks pass. Three review layers completed and retained findings were corrected. Detailed evidence is recorded in the spec and README. Physical Android and user acceptance remain open.
