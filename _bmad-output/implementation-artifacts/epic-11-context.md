# Epic 11 Context: Week overview

> Historical planning context. The approved spec-11-week-overview.md (5 December 2026) supersedes the open layout decisions below. Numbered 11.1–11.4 stories and selected layouts are now recorded in the epic overview, PRD and UX documents.

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Give the user more space to understand timed activities and busy days by switching between month and week views of the same saved tasks. This is an approved backlog extension to the personal calendar for work, family and studies. Detailed week behaviour, mobile and PC presentation, and acceptance criteria have not yet been agreed in the supplied planning artifacts; this context preserves the applicable calendar constraints without resolving those open decisions.

## Stories

- No numbered Epic 11 stories have been defined in the supplied epics overview. A story breakdown remains to be prepared from the agreed week-view scope.

## Requirements & Constraints

- Month and week must represent the same tasks, categories, completion states and recurrence occurrences. Changing presentation must not copy, shift, hide unexpectedly or otherwise alter saved work.
- Keep the distinction between dated timed tasks, dated untimed tasks and undated tasks. A task has one optional date, not separate work and deadline dates. Timed tasks require both times, a date and an end later than the start on that same date; overnight intervals are unsupported.
- Unfinished overlapping tasks keep their category background and receive red title text plus a textual conflict cue. Touching endpoints do not conflict; completed tasks do not contribute. Category filtering must not suppress conflicts with hidden tasks. Saving a conflict remains allowed and rescheduling stays manual.
- Completed tasks remain visible with a checked checkbox and strikethrough until explicit cleanup. Cleanup hides completed work across dates and categories without deleting it; reopening restores its dated or undated location. Ordinary views respect the selected category, while clearing the filter restores all categories.
- Keep tasks, category names, holiday names, today and conflict/completion cues readable over saved colours and photos. Holidays remain independent of task records and permit normal task entry.
- Use Norwegian Bokmål for controls, labels, status and errors. Main actions must work with keyboard and touch, with meaningful labels, visible focus and non-colour status cues. Zoom or crowded days must not make tasks unreachable.
- Preserve drafts on failed saves, reject stale edits, and never replace unreadable storage with an empty calendar. View changes, resizing and background updates must not silently discard unsaved edits.
- The backlog authorises a week overview, not week numbers, drag-to-reschedule, reminders, external calendar integration or automatic scheduling. Exact week navigation, initial selection, timed/untimed arrangement and mobile presentation need explicit definition before implementation claims.

## Technical Decisions

- Keep task dates as local calendar dates and times as local wall-clock values. The planning approach uses `YYYY-MM-DD` and `HH:mm` and avoids UTC conversion of date-only values. Derive calendar presentations from shared task data rather than maintaining a separate week dataset.
- Preserve browser-local ownership: each browser profile and site address has its own saved calendar. No login, cloud database or device synchronisation is part of this extension.
- Publish mutations only after persistence succeeds. Preserve write coordination and stale-record protection across tabs; display a recoverable error when saving or reading fails. User-entered content must be rendered as text.
- Recurrence is unbounded in intent but must not require generating every future occurrence. Apply the existing daily, weekly, fortnightly and monthly rules to the requested date range; monthly short-month dates clamp and return to the original day later, while local dates/times survive daylight-saving changes.
- Stable occurrence identity must survive individual edits, moves, completion, reopening and deletion. A stopped series retains today, history, completed occurrences and individually edited future occurrences while suppressing untouched future dates. Present effective dates and exceptions consistently with the other calendar views.

## UX & Interaction Patterns

- Preserve the calm calendar appearance, category naming, independent today marking and clear selected-date state. Exact week layout has no approved visual reference yet.
- Existing mobile behaviour starts with a seven-column month, opens a near-full-screen day dialog, places untimed tasks above the full-day timetable, and puts upcoming groups below the calendar. Existing PC behaviour retains a left overview and an in-calendar expanded day with untimed tasks beside its timetable. These are the established interaction baseline; the week extension must explicitly settle its corresponding presentations.
- Task titles open the shared editor; checkboxes toggle completion without opening it. Date/add entry prefills the chosen date, and time entry additionally prefills start time without inventing a duration. Leaving a changed draft requires discard confirmation; failure retains form values and focus.
- Upcoming groups use real local today and Monday–Sunday boundaries independently of the displayed calendar period. Each group expands independently. Navigating the week must not redefine these groups around the displayed date.
- Distinguish empty, category-filtered and read-failure states. Preserve focus through opening, closing, refreshing and responsive rearrangement; no essential action should depend on hover alone.

## Cross-Story Dependencies

- Epic 7 supplies the responsive baseline; physical Android touch/keyboard acceptance remains outstanding and must not be inferred from viewport emulation.
- Epics 2–4 supply category filtering, saved appearance and holidays. Epic 8 supplies recurring occurrences; Epic 9 task search navigates to the shared editor. Week presentation must stay consistent with these behaviours and with whole-calendar replacement/recovery from Epic 10.
- Epic 5's ten-task acceptance run, external user trials and independent startup checks remain separate obligations. Completing a week implementation does not close them. AI remains deferred until the calendar is accepted.
