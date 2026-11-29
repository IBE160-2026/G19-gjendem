# Epic 7 Context: Adapt the calendar to mobile and larger PC screens

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Make the existing personal calendar comfortable in a mobile browser and on larger PC screens while preserving the familiar desktop arrangement and task behaviour. The user has now authorised starting this epic, primarily for Android Chrome; earlier backlog instructions deferring its start are historical. Retain the month-first overview, reliable access to every visible task and existing saved data. This work does not constitute overall calendar acceptance or authorise deferred AI work.

## Stories

- Story 7.1: Keep the complete month on mobile
- Story 7.2: Open a large mobile day view
- Story 7.3: Scroll to the upcoming overview on mobile
- Story 7.4: Preserve PC layout and use wider screens
- Story 7.5: Verify responsive use

## Requirements & Constraints

- Keep all seven weekdays within the mobile viewport without horizontal page scrolling to find a weekday. Vertical scrolling is allowed. Compact previews may shorten displayed text, but must not change saved titles or prevent full task access. Show up to two previews and an accurate remaining count under the current category filter and cleanup rules.
- Preserve task creation, editing, deletion confirmation, completion/reopening, filtering, cleanup and appearance controls across layouts. Resizing changes presentation only: task data, saved preferences and unsaved drafts must survive.
- Preserve today's independent marking, named categories, holiday names/flags, completion cues and textual conflict cues over custom colours and images. Task access and meaningful status cannot depend on colour or hover alone.
- Use Norwegian Bokmål throughout the interface. Retain labelled semantic controls, visible keyboard focus, logical focus restoration and usable browser zoom. Normal text targets 4.5:1 contrast; essential controls and focus boundaries target 3:1.
- Mobile controls and forms must remain reachable with the on-screen keyboard open. Verify narrow portrait, mobile landscape, normal PC and larger PC layouts, recording exact dimensions and browsers. Android Chrome is the primary mobile target. Record actual device checks separately from emulation; compare desktop screenshots and interaction results before and after.
- Verify long titles, crowded days, filtered counts, holidays, today and conflicts on custom backgrounds, plus month navigation, day opening/closing, creation/editing/completion, filters and appearance. Existing desktop reference sizes are 1366x768 and 1920x1080 CSS pixels.
- No login, shared tasks, cloud storage, migration or device synchronisation is included. Each browser/profile/site address retains its own data. Week view, recurrence and other unapproved brainstorming features remain outside scope.

## Technical Decisions

- Extend the established plain HTML/CSS/JavaScript application; no replacement framework, starter or infrastructure is needed. Keep local development and the published static frontend supported. The architecture folder's Website V2 document concerns another application and supplies no constraints for this calendar.
- Use the same task collection and date/time rules for both presentations. Date-only values remain local calendar dates rather than UTC conversions. Preserve same-day paired times, the full-day timetable, five-minute input rules and established treatment of legacy times. Conflicts still consider all unfinished tasks even when categories are filtered; completed tasks and touching endpoints do not conflict.
- Preserve browser-local persistence and existing protections: save before reporting success, retain failed drafts, reject stale edits and never replace unreadable data with an empty collection. Display user text safely. Responsive changes require no data migration or external request.
- Breakpoints, intermediate/tablet behaviour and the concrete test-device matrix were not fixed in the approved epic. Settle and record them during implementation preparation rather than presenting guessed thresholds as user decisions. Reconcile the mobile additions into the PRD and UX contracts before implementation; older desktop-only and prototype narrow-screen descriptions do not override the approved mobile epic.

## UX & Interaction Patterns

On mobile, the month stays the initial overview. Opening a day presents a near-full-screen day view with that date's untimed tasks above the timetable and all matching tasks reachable by scrolling. Closing returns to the month; changed drafts retain their discard protection. The upcoming sections sit below the calendar, reached by ordinary scrolling without a separate overview drawer.

On desktop, preserve the left overview, calendar controls, in-calendar expanded day and untimed-task panel on the right. Wider screens give the calendar more horizontal room without turning on the mobile day presentation or indiscriminately scaling text and controls. Retain the accepted compact header, notice, grouped controls, rounded day cards, quiet grid and optional mountain/custom backgrounds. The closed month fits the established desktop reference viewports; expanded days, editors, expanded lists and zoom may scroll.

Both layouts retain the same upcoming periods: today, after today through Sunday, and next Monday onwards, derived from the actual local date rather than the displayed month. Each starts with two tasks and expands/collapses independently. A checkbox changes completion without opening the editor; opening a task edits its existing record. Successful saves collapse the day; failed saves keep the editor and values. Completion stays visible until cleanup, and cleanup hides rather than deletes completed records.

## Cross-Story Dependencies

The compact month, mobile day surface and relocated overview must share one consistent responsive mode while desktop preservation applies throughout. Verification covers the combined result, including viewport changes during editing. Reuse the accepted category, appearance, holiday and past-unfinished behaviour; do not rebuild those features. Broader calendar acceptance, external user trials and publication verification remain separate Epic 5 obligations. Epic 6 AI work remains deferred until calendar acceptance.
