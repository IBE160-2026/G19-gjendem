# Epic 10 Context: Backup and recovery

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Protect the user's browser-local calendar by letting them download a backup and restore it from a file. The latest user approval includes tasks, recurrence, categories and appearance, with a preview before changes. This resolves the earlier uncertainty about including categories and appearance, but does not settle whether importing replaces existing data or merges with it. This is manual backup and recovery, not automatic synchronisation between devices. The existing overview supplies the epic scope; detailed backup behaviour and acceptance criteria still need to be defined.

## Stories

- Numbered Epic 10 stories have not yet been defined in the approved overview. Its scope is export/import, validation and a safe choice for handling existing data.

## Requirements & Constraints

- Include the saved calendar as a whole: dated and undated tasks, descriptions, optional times, completion and cleanup state, recurring activities and their individual changes, categories and saved appearance. Completed tasks hidden by cleanup remain recoverable data and must not disappear from a backup.
- Preserve recurrence meaning: daily, weekly, fortnightly and monthly schedules; monthly anchors that clamp in short months and return in longer months; individual edits, completion and deletion; explicit stopping with retained history and exceptions. Recovery must not silently restart stopped activities or lose retained occurrences.
- Preserve category identities, custom categories, renamed display names and colours. The original Ellers category remains the default. Category filters affect views rather than saved task membership.
- Appearance includes colours and the independent surrounding and continuous calendar-grid images. Recovery must retain readable dates, tasks, category labels, today and conflict cues. Appearance changes must not alter task details.
- Validate the selected file before changing saved data. Show a preview before applying changes. The choice between replacing and merging existing data is explicitly unresolved; do not implement either as an assumed approved default. Conflict handling and the exact preview contents belong in the detailed specification.
- Failed reads and writes must give understandable feedback and preserve existing information. Do not silently substitute an empty dataset for invalid stored data. Unsaved task, category and appearance drafts must not be discarded by incidental refreshes or other-tab updates.
- Storage is specific to the browser profile and address. The published HTTPS site, localhost and other profiles have separate data. A downloaded file must not be described as cloud storage, ongoing synchronisation or automatic migration.
- Keep calendar-wide acceptance, external user trials and physical Android checks distinct from automated verification. This epic does not complete those pending activities or authorise AI integration.

## Technical Decisions

- The application follows a small plain-JavaScript frontend approach with browser-local persistence. Use the relevant calendar technical plan and current product constraints; the planning directory also contains an unrelated publishing-commerce architecture document whose database, cloud backup and hosting decisions do not apply here.
- Retain the existing single task model and local-calendar date/time semantics. Date-only values must not shift through UTC conversion. All calendar views must continue to describe the same underlying tasks after recovery.
- The technical plan calls for versioned local snapshots, separate data/storage rules and rendering, and publishing successful changes to the interface only after storage succeeds. Invalid data needs a recoverable message without destructive replacement.
- Existing multi-tab protection must remain effective during recovery: coordinate writes and reject stale changes rather than overwriting newer work. Detailed restore persistence and failure-recovery design remain implementation decisions to resolve before claiming safe import.
- Treat imported titles, descriptions and category names as text, never executable HTML. No external AI service or credentials are required for this feature.
- No backup file schema, compatibility policy, size limit or merge policy has yet been approved in the source plans. Define these explicitly in the detailed spec rather than presenting assumptions as settled requirements.

## UX & Interaction Patterns

- Use concise Norwegian Bokmål, descriptive keyboard-accessible controls and feedback that does not rely on colour alone.
- Follow the established preview, explicit save and cancel distinction. Selecting a file and viewing its contents must not imply that recovery has already happened. Clearly distinguish a validated preview, successful persistence and failure.
- Preserve the existing desktop calendar and mobile month/day workflows. Import/export controls and previews must remain usable at both sizes without hiding relevant task information or interrupting unsaved work.
- Explain the effect on existing data before the final change once replace-versus-merge behaviour has been agreed. Do not claim success until the data has actually been saved.

## Cross-Story Dependencies

- Category and appearance work establish the identities, custom colours, image independence and draft-preservation behaviour that backup must retain.
- Recurrence work establishes the schedule, stop and exception semantics needed for complete recovery; exporting only visible calendar occurrences would not preserve that approved behaviour.
- Search and every task view must reflect the recovered data consistently. Existing stale-selection and other-tab protections must continue to work after recovery.
- Detailed import behaviour depends on resolving the remaining replace-versus-merge choice. Preparing export, validation and a reviewable preview can proceed without treating that decision as answered.
