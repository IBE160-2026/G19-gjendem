---
title: "Smart To-Do Experience"
status: draft
created: 2026-09-27
updated: 2026-12-06
sources:
  - ../../prds/prd-smart-to-do-2026-09-27/prd.md
  - ../../../../product-brief.md
  - .memlog.md
  - mockups/smart-todo-skisse.html
---

> **Reading guide — 6 December 2026:** The foundation records the original desktop design; dated extensions below describe later approved appearance, mobile and week behaviour. They supersede conflicting foundation wording. Current delivery and remaining user/device acceptance are in the [epic overview](../../epics-and-stories-overview.md). The draft marker is retained because this document's original full UX workflow was not formally closed; it does not mean all described features are unimplemented.

# Smart To-Do — Experience

## Foundation

A local desktop browser app in Norwegian Bokmål, without login or cloud synchronisation. [DESIGN.md](DESIGN.md) owns its visual identity. No component library is required by UX. Stored tasks belong to the same browser environment; clearing browser data can remove them. Architecture chooses the storage implementation. Draft ready for review: sketch approval does not complete the optional reviewer gate or confirm unmocked surfaces.

A task has one optional date, optional paired start/end times, a title, description, one category and completion status. The user describes the purpose; there are no separate work and deadline dates/types. Jobb, Skole, Familie and Ellers are the four named categories; Ellers replaces “Uten kategori”. These latest decisions supersede earlier brief/PRD terminology and completed-task removal behavior; the parent planning update reconciles the PRD.

## Information Architecture

| Surface | Entry and purpose | Visual coverage |
|---|---|---|
| Month overview | App opens on current month; find today, browse dates and categories. | [Approved sketch](mockups/smart-todo-skisse.html) |
| Left task overview | Beside month; I dag, Denne uken, Kommende. | Approved sketch |
| Expanded day | Click date; show timed tasks plus selected-day untimed tasks on right. | Approved sketch |
| Inline editor | Day plus, time click or existing task click. | Approved sketch; deletion/storage errors not mocked |
| Undated task access | Required to find/create/edit tasks with no date; entry placement unresolved. | Spine-only, needs coverage choice |
| Earlier unfinished task access | Required independently of displayed month; use neutral dates, not assumed missed deadlines. | Spine-only, needs coverage choice |
| Completed inventory | Previously approved separate view; inline visibility now mandatory; whether to retain an additional inventory needs reconciliation. | Spine-only |
| Category filter/customisation | Filtering inherited from PRD; creation of additional categories needs reconciliation with four-category design. | Spine-only |
| AI category suggestion | Stage 2 only; explicit user-requested suggestion. | Deferred, not mocked |

## Voice and Tone

Use concise, neutral Bokmål. Labels: “Ny oppgave”, “Tittel”, “Beskrivelse”, “Dato”, “Kategori”, “Start (valgfritt)”, “Slutt (valgfritt)”, “Lagre oppgave”, “Avbryt”. Never label the single date “Arbeidsdato” or “Innleveringsfrist”.

Feedback proposals: “Oppgaven er lagret.”, “Ingen oppgaver.”, “Skriv en tittel.” and “Kunne ikke lagre. Opplysningene dine er beholdt.” Use “Overlapper” alongside red text. Do not claim cloud backup or synchronisation.

## Component Patterns

| Component | Behavioral contract |
|---|---|
| Calendar toolbar | Browse months and return to real current date; sidebar periods remain relative to today, not displayed month. |
| Calendar day | Date opens enlarged day; plus opens editor with selected date, no assumed time. Overflow opens that day. |
| Period section | I dag = today; Denne uken = after today through current week end; Kommende = next week onward. Two tasks initially; “Vis mer” expands only that section inline. “Vis mindre” is the sketch's proposed reversal. |
| Task row | Checkbox toggles completion without opening editor; title opens prefilled editor. Preserve completed tasks with check and strikethrough in timetable and both sidepanels. |
| Expanded day | Selected date's timetable and untimed panel; successful editor save collapses day. Failed save preserves form and expansion. |
| Timetable | Sort by start time; click time to prefill date and start, user supplies end. No automatic duration or rescheduling. |
| Untimed panel | Only selected-date tasks with neither time; dated timed tasks belong in timetable. Undated tasks are not placed here. |
| Task editor | Create/edit share fields; title required, date optional. Default Ellers. Save validates and persists before reporting success. Changing date relocates same task, not a copy. |
| Feedback | Saving, invalid input and storage failure are distinguishable; retain draft on failure. Announce completion and successful save without moving task focus unnecessarily. |
| Auxiliary task view | Must support editing undated and earlier tasks without inventing a date. Placement/editor host unresolved; do not pretend the date-only prototype covers this. |
| Category control | Single category choice. Filtering must be clearable; custom category creation and its colour assignment remain open. |
| Delete confirmation | Existing requirement: confirm before deletion, cancel leaves data unchanged. Placement unmocked. |
| AI suggestion | Stage 2: explain sent text, request suggestion, accept/reject/change explicitly. Failure leaves ordinary task operations available. |

## State Patterns

| State / applicable surfaces | Response |
|---|---|
| Initial load — all task views | Read stored data before showing success/empty state. A read failure must not overwrite existing data with an empty collection. |
| Empty — month, period, timetable, untimed and auxiliary lists | Show clear empty text and reachable add action; keep month navigation. |
| Expanded/collapsed — day and periods | Maintain selected date and an accessible expanded state. Collapsing a period affects display only. |
| Editing/invalid — inline editor | Keep values; identify blank title and invalid time fields in text; focus first error on submit. |
| Saving/error — mutations | Avoid duplicate submissions. Do not collapse or claim success after failure; failed checkbox/delete updates must not masquerade as persisted changes. |
| Complete/reopened — task views | Checked and struck through; unchecking restores ordinary text. Completion does not remove timetable/sidebar rows. |
| Conflicting — timed tasks | Both titles use `{colors.conflict}` while category fill stays. Proposed “Overlapper” text gives non-colour information. User resolves manually. |
| Keyboard focus — every interactive surface | Visible `{colors.today}` focus indicator and logical focus order; never hide focused task when collapsing. |
| Offline — Stage 1 | No external request is required for ordinary task operations. Local server/app availability and storage limits are explained during setup. |
| Filtered/no matches — category view | Keep visible active filter and clear action; distinguish no matching tasks from empty storage. |
| Confirming delete — editor | Explain targeted task; preserve it on cancel. |
| AI pending/failed — Stage 2 | Indicate request status; allow normal task management; do not silently apply unknown categories. |

## Interaction Primitives

Click or keyboard-activate visible controls; plus and time buttons have descriptive accessible names. Checkbox clicks do not bubble into task editing. Form values are not saved just by opening/closing a day. Dragging and automatic conflict resolution are not required.

Proposed implementation defaults, not separately confirmed: Monday–Sunday week; sort sidebar by date then time with untimed last; adjacent end/start times do not conflict; same-day intervals overlap when each starts before the other ends; require both times or neither and end later than start; time requires a date; no overnight intervals initially. The prototype ignores completed tasks when detecting conflicts. This last rule and completed items in month cells still need confirmation.

## Accessibility Floor

Use semantic buttons, checkboxes, labels and headings; expose selected date, today, completion and expanded state to assistive technology. Keyboard users must be able to add, edit, complete, expand and delete. Focus enters the title when editor opens and returns to the date/add control after save; error feedback is announced. Do not copy the prototype's full-DOM rerender focus loss into the app.

Names accompany category colours; conflict and completion also have text/control cues. Use the contrast targets in DESIGN.md. Support browser zoom without losing access to any tasks or controls. No essential actions rely solely on hover or colour. Time entries support minutes even if timetable labels use hours.

## Responsive & Platform

Desktop browser is the agreed target. Preserve left overview, main calendar and selected-day untimed panel on its right at the supported desktop width. The sketch stacks panels and hides month task cards at narrow widths; those are prototype fallbacks, not approved mobile requirements. Do not hide task access during zoom: a date must still open its full task list. Supported minimum width and handling of a crowded day need implementation verification.

## Key Flows

### Morning overview — Matthew

1. Matthew opens the local app and finds the marked current date.
2. He reads I dag, then remaining-this-week and upcoming sections.
3. He expands “Vis mer” in I dag to see all today's tasks.
4. **Climax:** His family, school and work tasks are visible together without checking separate notes.

Empty day: show a calm empty state, retain all navigation. Storage read failure: explain failure rather than show a false empty calendar.

### Add or revise a timed task — Matthew

1. Matthew clicks a day's plus, or opens a day and clicks a time.
2. The inline editor has that date and, for a time click, that start time.
3. He supplies title, optional description, category and desired end time; saves.
4. **Climax:** The day collapses and the saved task appears on its date and appropriate sidebar period.
5. To revise it, he clicks the task, changes its values and saves the same record.

Validation or storage failure keeps the editor and entered text intact. Reopening the browser in the same environment must retain saved data (FR-1, FR-2, FR-4–6).

### Untimed task and conflict resolution — Matthew

1. Matthew opens the selected day; tasks without time are on its right.
2. He opens one, adds start and end and saves; it moves into the timetable.
3. Two overlapping tasks now have red titles and the proposed “Overlapper” cue.
4. He edits one interval manually.
5. **Climax:** The overlap indication disappears once the intervals no longer conflict; categories remain recognisable.

An invalid interval retains the draft. No automatic move occurs. Timetable range must not make a valid early/late task unreachable.

### Complete, reopen or delete — Matthew

1. Matthew checks a task in the timetable or a sidebar.
2. **Climax:** It remains in place with a check and strikethrough, so he sees progress without losing the day's overview.
3. Unchecking restores unfinished status; deletion instead requires opening the editor and confirming.

Cancel deletion preserves the task; a storage failure is reported and must not appear successful (FR-2–4).

### Unmocked follow-on flows — Matthew

1. Matthew needs an undated task or an unfinished task from an earlier date (FR-7); an explicit entry must lead to a list and editor without inventing a date.
2. He filters by category and clears the filter (FR-8).
3. In Stage 2 he requests, checks and accepts or rejects an AI category suggestion (FR-9–10).
4. **Climax:** Tasks remain findable and under his control regardless of date, category or AI availability.

These are required flow coverage notes, not approved surface designs. Confirm their entry points and whether a visual reference is needed before implementing them. AI failure must not block local editing.

## Open Items Before Final UX Handoff

- Confirm coverage for undated and earlier unfinished tasks; editor host when no date is selected.
- Design the inherited custom-category and filtering controls, retained in revised FR-8. Revised FR-3 replaces the separate completed inventory with completion in place; no separate completed screen is required.
- Confirm proposed week boundary, overlap boundaries/completed-task participation, untimed ordering and month-cell completion visibility.
- Replace sample timetable hours with an accessible full-day strategy; clarify initial handling of overnight intervals and times without dates.
- Confirm unsaved-edit behavior when navigating away; prototype currently discards drafts and must not be copied silently.
- Offer optional reviewer lenses and explicit spine-only versus additional-mock choice. No final approval or reviewer validation is claimed here.
## Past-unfinished review increment — 23 November 2026

**Follow-on delivery, same day:** Each listed task now offers "Lagre som utført" and "Endre". Editing replaces the list with the existing task form inside this dialog. Saving or cancelling returns to the refreshed list; changed drafts require confirmation before discarding. Successful completion retains the record elsewhere. The dialog remains open for remaining qualifying tasks and closes when none remain, except that background changes never discard an active editor. Failed saves retain drafts and display an error. Keyboard focus survives list refresh and completion failures. This supersedes the read-only limitation of the first increment below.

The first increment places a counted notice above the calendar workspace when saved incomplete tasks have dates before today. Its button opens a near-full-screen read-only dialog, showing title, date and named category for every qualifying task across categories, oldest first. The upper-left cross closes without changing data; Escape and backdrop clicks do not dismiss. Focus moves into the dialog and returns to its entry when closed. The notice remains available on subsequent visits. Background refresh never opens the dialog or resets an existing task draft. Read failures clear stale rows and show feedback. This supersedes earlier unresolved access-placement proposals. Editing/completion inside the review is still the next increment; ordinary calendar actions remain available after closing. Desktop calendar layout is otherwise unchanged; Epic 7 is not started.

## Story 3.5 appearance choice — 27 November 2026

Offer the local mountain photo with separate surrounding/grid actions in the existing appearance editor. Both use preview and explicit Save, Cancel and Reset, with the same independent cancellation, validation, failure feedback and stale-write protection as personal uploads. Loading blocks Save; cancellation/removal/reset invalidate late responses. Existing task and category drafts are preserved. No default image replacement or mobile interaction change.

## Desktop compact overview — 27 November 2026

Story 3.5 now includes a closed month and main controls fitting the initial PC viewport at tested ordinary desktop sizes. The notice stays visible in a compact top position and opens the same review dialog. Two previews per day are shown on desktop; Vis mer opens all selected-day tasks using existing unsaved-change protection. Expanded day/forms may extend the page. Resizing only changes presentation and does not reload or discard drafts. This does not implement Epic 7 mobile behavior.

## Epic 7 mobile interactions — 29 November 2026

Mobile day/date/remaining-count entry opens a native dialog. All task actions reuse the existing editor and save rules. Close/Escape returns to the month only after the existing discard confirmation when needed. Successful save closes the day; failed save retains the form. Width changes move the existing day DOM between dialog and inline row, preserving unsaved fields. Mobile untimed tasks are above the full-day timetable; upcoming periods follow the calendar in visual and focus order. Android Chrome is primary; real on-screen keyboard/user checks remain separate from viewport emulation.

## Recurring task interactions — 29 November 2026

New-task forms default to Ingen gjentakelse and offer Hver dag, Hver uke, Annenhver uke and Hver måned. Explain that recurrence needs a start date and continues until stopped. Monthly short-month dates clamp then return to the original day. Existing occurrences show their series frequency/stopped state and explain that ordinary actions affect only that occurrence; existing single tasks do not gain recurrence controls.

Stopp gjentakelse is separate from Slett oppgave. Confirmation explains that untouched dates after local today stop while today, history, completed and individually edited future occurrences remain, that unsaved form edits are discarded on successful stop, and that no restart exists. Failed saves/stops retain drafts. Past-dialog stopping returns to the refreshed past list. The same editor moves between PC and mobile without reconstruction on resizing.

Upcoming recurrence previews explicitly end after 90 days, with month navigation providing later dates. Past review displays an exact overall pending count and 90-day dated pages starting at the oldest pending task; earlier/later and oldest controls keep old tasks reachable. Page counts are distinct from the total. Completed exception records remain in Fullført and cleanup/reopening remains recoverable. No physical Android acceptance is implied by emulated browser checks.

## Task search interactions — 5 December 2026

Søk in the calendar actions opens an input-focused modal. Typing updates literal title/description matches across all categories and dates; include completed/archived by default, with Bare uferdige optional. Blank input asks for text; no-match and read-error messages are distinct. Search preserves the underlying draft; choosing a task asks before discarding an unsaved editor, closes search and opens the existing editor at its effective date or Uten dato. Failed saves keep the draft. Close and Escape return focus to Søk, and query/filter survive reopening only in memory.

Root rows sort by Norwegian title with stable identity ties, showing at most 50 per page. Ordinary rows show category, date/time and completion. Recurring rows show activity title/category, frequency and stopped state. Expand to matching dates in one month, starting nearest today with future preferred on ties. Earlier/later month buttons keep every date accessible; moved matches use effective dates and undated matches appear separately. Only surviving occurrences match; template text never overrides edited text. Counts distinguish activities from ordinary tasks. Cross-tab updates refresh results without replacing drafts; selection rechecks stale identities before navigation.

Local automated checks passed at 1440/390px. User acceptance and real Android touch/keyboard checks remain pending, separately from Epic 5 trials.

## Backup interactions — 5 December 2026

Sikkerhetskopi opens a labelled responsive modal. Last ned gjeldende kalender exports saved data only, with a reminder to check Downloads. File selection validates before presenting separate concrete-task/activity counts, category count and included colours/photos. Explain replacement of the whole saved calendar and offer a current-state download. A checkbox and Erstatt kalenderen are the explicit final confirmation. Cancel/Escape closes without writes and returns focus.

Unsaved task, new-category, category-management or appearance drafts and pending photos must be saved/cancelled before applying; preserve them and explain what to do. Another-tab changes require a new preview. Invalid files, unsupported versions, file-read errors and insufficient space have distinct messages. Successful commit reloads every view. Interrupted replacements recover old data on reload; unresolved recovery blocks normal use with a visible retry message. Without Web Locks explain why applying is unavailable while preserving download and preview. Manual phone downloads/file transfer and physical Android acceptance remain separate.

## Week overview interactions — approved 5 December 2026

Måned is the initial view. Uke opens the Monday–Sunday week of the selected/expanded date, otherwise the shown date. Navigation moves seven local dates, I dag returns to this week, and Måned returns to the anchor month; labels and disabled boundary controls describe the current mode. View selection is not saved. Upcoming groups stay anchored to real today.

Day/date and + actions reuse the existing editor; hourly + supplies date and start only. Click task titles to edit and checkboxes to complete/reopen. Every navigation/view change asks before discarding a changed draft, and cancellation retains values. Failed writes retain the editor; cross-tab refresh keeps its original comparison snapshot, rejecting stale saves. Rotation moves the same editor nodes between the desktop panel and mobile dialog. Shared refresh retains week and editor scroll and focused form controls. Physical Android touch/keyboard acceptance is separate from emulated widths.
