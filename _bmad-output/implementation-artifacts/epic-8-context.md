# Epic 8 Context: Recurring tasks

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Let the user enter a regular work, family or study activity once and see its occurrences until explicitly stopping repetition. The authorised frequencies are daily, weekly, fortnightly and monthly. Editing and completion affect only the selected occurrence. The user authorised starting this extension while physical Android acceptance remains separately pending, superseding the earlier suggested delivery sequence and historical recurrence exclusion. Planning exists; implementation readiness still depends on the open monthly and stopping decisions below.

## Stories

- Story 8.1: Create a recurring activity
- Story 8.2: Display and retain occurrences
- Story 8.3: Handle one occurrence independently
- Story 8.4: Stop repetition
- Story 8.5: Verify recurrence across existing features

## Requirements & Constraints

- Repetition is optional and defaults to off. A recurring activity needs a start date; ordinary undated tasks remain supported. Preserve title validation, optional description, named category and optional paired times. Times stay within one day with end after start; new or changed times follow existing five-minute steps.
- A series has no required end date and continues until stopped. Calendar navigation and reopening must neither duplicate occurrences nor silently end repetition. Each occurrence must have consistent identity and status wherever it appears.
- Changing an occurrence, including moving its date, must leave other occurrences and series settings intact. Completion, reopening and cleanup are independent per occurrence. Deleting one occurrence must not cause it to reappear later. Bulk series editing is outside this version.
- Stop is a separate explicit action from editing or deleting one occurrence. Preserve historical and completed occurrences, explain the affected dates before confirmation, and retain the previous saved state on failure. A stopped series must remain stopped after reopening.
- **Open monthly decision:** when the original day does not exist in a month, use that month's last day and return to the original day later, or skip the month. Neither option is approved yet.
- **Open stopping decision:** define the cutoff and handling of already edited future occurrences before implementing stopping. Do not assume a destructive default.
- Preserve existing completion visibility: checked and struck-through occurrences remain visible until cleanup. Cleanup hides completed items without deleting them; Fullført retains access and reopening restores them. Other occurrences remain unaffected.
- Preserve category filtering, all-category conflict detection and the past-unfinished review. Conflicts involve only unfinished timed items on the same date; touching endpoints do not overlap. Never reschedule automatically. The past review includes incomplete dated items strictly before real local today, across categories and displayed months.
- Verify recurrence boundaries, leap years, daylight-saving changes, independent edits, stop behaviour, reload persistence and integration with existing views. Keep existing single-task data readable. Update requirements, interaction documentation and user guidance with the delivered behaviour and actual verification evidence.

## Technical Decisions

- Retain the existing plain HTML/CSS/JavaScript application and browser-local persistence. This extension adds no accounts, cloud storage, external calendar connection or cross-device synchronisation. Historical starter/framework proposals and unrelated website architecture are not instructions for this work.
- Treat calendar dates and times as local values. Do not shift date-only values through UTC or let daylight-saving boundaries change the intended local date/time.
- An unbounded series requires finite queries; do not attempt to store infinitely many occurrences. If an upcoming preview has a bounded range, explain that range and preserve access to later dates. The precise recurrence storage model is not yet prescribed by planning.
- Preserve versioned data, read the latest state before mutations, coordinate competing writes and reject stale edits. Do not overwrite unreadable saved data with empty collections. A failed recurring creation must not leave a partially created series.
- Persist successfully before claiming success or replacing the visible saved state. Retain drafts on failure and across background updates. Existing records must remain compatible without an automatic destructive migration.
- Display user-entered values as text. Ordinary task management remains local and independent of AI; no AI work is authorised by this epic.

## UX & Interaction Patterns

- Add repetition to the existing task editor using concise Norwegian Bokmål labels. Keep the occurrence scope clear and distinguish stopping repetition from ordinary edit/delete actions. Preserve save/cancel behaviour, discard confirmation and understandable validation/storage feedback.
- Reuse the PC inline day editor and the mobile near-full-screen day dialog. Mobile remains a seven-column month with two previews and access to remaining tasks; untimed tasks precede the timetable and upcoming sections sit below the calendar. Wider layouts retain the left overview and inline expanded day. Resizing must preserve editor drafts.
- Preserve category names and colours, checkbox/strikethrough completion, textual conflict cues, today marking and holiday information. Recurrence controls need semantic labels, keyboard access, visible focus and meaningful focus restoration. Errors must not close the editor or discard entered values.

## Cross-Story Dependencies

Creation and occurrence display establish the shared identity and persistence behaviour needed for individual exceptions and stopping. Monthly behaviour must be settled before its date rules are final; stopping semantics must be settled before that action is implemented. Combined verification covers both new series and pre-existing single tasks across calendar, day, upcoming, past review and completed views. Epic 7 physical-device acceptance and Epic 5 user trials remain separate outstanding work; Epic 6 AI remains deferred.
