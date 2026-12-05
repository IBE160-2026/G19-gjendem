---
title: 'Epic 10 backup and recovery'
type: 'feature'
created: '2026-12-05'
status: 'draft'
route: 'dispatch'
baseline_commit: 'e542f548354ac00752070923a948d613df2a8fcd'
review_loop_iteration: 0
---

<frozen-after-approval>
## Intent

Protect the browser-local calendar by letting the user download a backup file and restore it later or on another device. The user approved starting Epic 10 including tasks, recurring series, categories and appearance, with a preview before applying an import. Completed and tidied records, recurrence exceptions and saved background images are part of the saved calendar, so they must round-trip too.

## Boundaries & Constraints

Always export saved data without altering it. Preview and cancel must never change the current calendar. Validate the entire backup before offering application; distinguish invalid files, unsupported versions, read failures and insufficient storage. Preserve stable task/category/occurrence identities and the agreed recurrence rules. Protect unsaved task, category and appearance drafts, including images still processing. Never silently overwrite changes made in another tab since preview. Do not claim restore success until all included state is committed and usable.

Never add cloud backup, accounts, automatic synchronisation, AI, encryption accounts or scheduled jobs. Do not export unrelated browser keys. No user calendar data is to be read or changed by development tests; use isolated fictional data. Physical Android and broader user acceptance stay separate. Push and deployment are not included in this implementation request.

## I/O & Edge-Case Matrix

| Scenario | Input/state | Expected result | Failure behaviour |
| --- | --- | --- | --- |
| Export | Valid saved calendar with optional appearance/photos | Download a versioned file containing all supported saved data | Read/validation error leaves data intact and reports no successful export |
| Preview | Supported backup selected | Explain file contents and proposed changes before application | No writes on read/preview/cancel |
| Restore on empty browser | Valid backup and explicit apply | Tasks, categories, series/exceptions and saved appearance become usable | No partial success |
| Restore on populated browser | Existing records plus incoming records | Apply the user-selected import policy | Policy remains unresolved below |
| Corrupt/foreign file | Invalid JSON, schema, image or unsupported version | Clear rejection | No current data replaced |
| Write failure | Storage quota or access failure during restore | Keep or recover the previous consistent state | Never silently leave only tasks or only appearance replaced |
| Concurrent changes/drafts | Another tab changes saved data or unsaved form exists | Require fresh preview / preserve or explicitly resolve draft | Never overwrite unexpectedly |
</frozen-after-approval>

## Open Questions

1. Import policy: replace the calendar with the backup (recommended for a first exact recovery version; offer downloading the current state first), or combine imported tasks with existing tasks (preserves both, but requires additional decisions about duplicate IDs, changed occurrences and conflicting category/appearance settings). Do not infer a merge or replace policy from the word backup.

## Code Map

- `app/model.js`: `storageKey` is smart-todo.v1; `readState` validates tasks, custom categories/overrides and series exceptions. Export finite definitions rather than the selected month's projection. Keep tombstones, retained/edited flags, archived completion and unknown compatible task-state fields where safe. Use existing validation on a memory-backed candidate before persistence.
- `app/appearance.js`: appearanceKey is smart-todo.appearance.v1; `parseAppearance`, `defaultAppearance`, `saveAppearance` and image limits define saved colours and two inline JPEG images. UI initialization runs on browser import, so separate pure helpers if backup code needs them without duplicated listeners. Current writes use a separate smart-todo-appearance lock; task writes use smart-todo-save.
- `app/main.js`: `persist`, `load`, `render`, `canLeave`, categoryDirty/categoryEdits and storage events govern drafts/writes. A restore crosses both stores and must coordinate them, then refresh all views including search. Do not assume canLeave alone protects category/appearance drafts.
- `app/index.html`, `app/styles.css`: add a compact Sikkerhetskopi entry and readable responsive preview/actions without disrupting the calendar layout.
- `app/server.mjs`: serve any new local module through the explicit allowlist. No package dependency is required for browser JSON download/upload.

## Tasks & Acceptance

- [ ] `app/backup.js` (new), `app/model.js`, `app/appearance.js`: define versioned round-trip envelope, full validation and preview summary; settle a coordinated restore strategy after the import policy is selected.
- [ ] `app/main.js`, `app/index.html`, `app/styles.css`, `app/server.mjs`: connect export, file selection, preview/cancel/apply and draft/stale-state handling, including necessary module serving.
- [ ] `app/backup.test.mjs`, `app/backup-check.mjs` (new): verify round-trip, actual downloaded contents, replacement/merge policy, import validation, quota failure at each write step, interrupted recovery and concurrent changes on PC/mobile using fictional data.
- [ ] PRD, UX, README and Epic 10 stories: document selected policy, how to recover, and any browser download limitations accurately.

Given dated/undated/completed tasks, category overrides, a stopped series and edited/deleted exceptions, when exported then restored into an empty isolated browser, then all supported saved behaviour is retained without new duplicates. Given custom background images, when restored, then the saved appearance remains readable. Given invalid import data or cancel, then original stored bytes remain unchanged. Given a failure between included writes, then a consistent previous state remains recoverable and success is not announced. Exact populated-calendar criteria must follow the unresolved policy before this draft becomes ready.

## Implementation Notes

Investigation only. No app changes or data mutations. Proposed file: UTF-8 JSON with explicit app/format/version marker and export timestamp, plus task state and appearance. Export does not include transient search/filter state or unsaved drafts. Preview should count concrete records and series separately rather than inventing an infinite occurrence count. Render imported labels as text, never HTML. Limit file size before parsing and retain existing image bounds. Browser download initiation is not proof of a file being saved to disk.

Two-key localStorage updates are not atomic. Once import policy is chosen, finalize a tested journal/recovery or equivalent coordinated design, including quota failure, startup recovery, writer locks and stale preview checks. A simple pair of unprotected setItem calls is insufficient. Do not choose destructive merge conflict rules without user input. Preserve existing unrelated untracked files.

## Spec Change Log

## Review Triage Log

## Verification

Planned: model round-trip and failure injection tests; isolated Edge download/import checks at 1440px and 390px; existing 43 unit tests and relevant task, recurrence, search and appearance regressions. Inspect preview and restored appearance screenshots. No tests have run for Epic 10 because its import policy remains open.
