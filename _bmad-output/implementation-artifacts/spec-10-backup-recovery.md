---
title: 'Epic 10 backup and recovery'
type: 'feature'
created: '2026-12-05'
status: 'done'
context:
  - '_bmad-output/implementation-artifacts/epic-10-context.md'
route: 'dispatch'
baseline_commit: 'e542f548354ac00752070923a948d613df2a8fcd'
review_loop_iteration: 1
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
| Restore on populated browser | Existing records plus incoming records | Explicitly confirmed replacement makes the calendar match the backup; offer download of current state first | Cancel preserves original bytes; no merging |
| Corrupt/foreign file | Invalid JSON, schema, image or unsupported version | Clear rejection | No current data replaced |
| Write failure | Storage quota or access failure during restore | Keep or recover the previous consistent state | Never silently leave only tasks or only appearance replaced |
| Concurrent changes/drafts | Another tab changes saved data or unsaved form exists | Require fresh preview / preserve or explicitly resolve draft | Never overwrite unexpectedly |
</frozen-after-approval>

## Approved Decision

The user chose replacement on 2026-12-05 ("erstatnitng"). The prior context file's unresolved policy is superseded. Preview shows saved task/series/category counts and included appearance, explains replacement, offers a current-state download, and requires an explicit "Erstatt kalenderen" confirmation. No merge. Save/cancel existing task, category or appearance drafts before applying; never discard them silently.

## Code Map

- `app/model.js`: `storageKey` is smart-todo.v1; `readState` validates tasks, custom categories/overrides and series exceptions. Export finite definitions rather than the selected month's projection. Keep tombstones, retained/edited flags, archived completion and unknown compatible task-state fields where safe. Use existing validation on a memory-backed candidate before persistence.
- `app/appearance.js`: appearanceKey is smart-todo.appearance.v1; `parseAppearance`, `defaultAppearance`, `saveAppearance` and image limits define saved colours and two inline JPEG images. UI initialization runs on browser import, so separate pure helpers if backup code needs them without duplicated listeners. Current writes use a separate smart-todo-appearance lock; task writes use smart-todo-save.
- `app/main.js`: `persist`, `load`, `render`, `canLeave`, categoryDirty/categoryEdits and storage events govern drafts/writes. A restore crosses both stores and must coordinate them, then refresh all views including search. Do not assume canLeave alone protects category/appearance drafts.
- `app/index.html`, `app/styles.css`: add a compact Sikkerhetskopi entry and readable responsive preview/actions without disrupting the calendar layout.
- `app/server.mjs`: serve any new local module through the explicit allowlist. No package dependency is required for browser JSON download/upload.

## Tasks & Acceptance

- [x] `app/backup.js` and optional `app/restore-storage.js` (new), `app/model.js`, `app/appearance.js`: implement validated round-trip envelope and coordinated, recoverable replacement described below.
- [x] `app/main.js`, `app/index.html`, `app/styles.css`, `app/server.mjs`: connect export, file selection, preview/cancel/apply and draft/stale-state handling, including necessary module serving.
- [x] `app/backup.test.mjs`, `app/backup-check.mjs` (new): verify round-trip, actual downloaded contents, replacement, import validation, quota failure at each write step, interrupted recovery and concurrent changes on PC/mobile using fictional data.
- [x] PRD, UX, README and Epic 10 stories: document selected policy, how to recover, and any browser download limitations accurately.

Given dated/undated/completed tasks, category overrides, a stopped series and edited/deleted exceptions, when exported then restored, then all supported saved behaviour is retained without duplicates. Given a populated calendar, when replacement is confirmed, then both stores match the backup and old unrelated tasks are absent. Given custom background images, when restored, then saved appearance remains readable. Given invalid import or cancel, then original bytes remain unchanged. Given a failure between writes or restart during replacement, then the previous consistent state is recovered and partial success is never announced.

## Implementation Notes

UTF-8 JSON with explicit app/format/version marker and export timestamp, task state and canonical appearance. Export only saved data, not transient filters or drafts. Count concrete records and series separately, render labels as text, cap file size before parsing, retain image bounds and reject invalid JPEG contents. Download initiation is not proof of disk persistence. Invalid current state must fail export honestly, not export an empty substitute; a valid backup may repair it with explicit replacement.

Two-key localStorage updates require a durable before-image journal: acquire both existing Web Locks in fixed order (task then appearance), compare both raw snapshots captured at preview, persist a versioned journal of previous raw strings/nulls, write both new stores, then remove the journal as commit point. Any failure rolls back; startup with a journal restores the previous pair before ordinary reads/writes. If rollback cannot finish, retain journal and block ordinary writes with a visible recovery error. Malformed journals must not trigger guessed writes. Coordinate all normal writers/readers and storage events so tabs cannot render or edit an intermediate pair; refresh all views after commit. Full reload after successful restore is acceptable once drafts/pending image processing are resolved. Insufficient space for the journal must fail unchanged. If Web Locks are unavailable, allow export/preview but explain that safe restore needs a supported browser. Test failures at every journal/store/commit step, rollback failure/retry, stale preview and interrupted startup. Keep this infrastructure limited to restore safety; no dependency or unrelated refactor.

Implementation handoff: implement sequentially and keep unrelated untracked files untouched. Do not commit or push; the parent handles independent review and session logs. Use isolated fictional data only. Browser checks may use installed Playwright at C:/Users/mgjen/AppData/Local/OpenAI/Codex/runtimes/cua_node/db1cc9e06a6c48d6/bin/node_modules/playwright with headless msedge; save logs/screenshots under ignored app/test-results using proper filesystem paths. Read local CLAUDE.md. Update implementation docs but leave final status/review triage/log commits to parent.


### Review iteration 1 — required implementation corrections

Use one coherent cached pair for every UI read (tasks, categories, appearance, search and past overview), captured under both locks; no UI reads of live localStorage outside that boundary. Refresh the cached pair and synchronously notify/render consumers while holding the locks. Normal task and appearance writes must coordinate with this same boundary (fixed task→appearance order), refresh the pair before releasing, and retain stale-edit checks and drafts. Startup must acquire the pair before initialization; adapt browser checks to wait for actual ready/actionable controls rather than assume async modules finished at navigation. Without locks, restore stays unavailable and ordinary use may retain its existing fallback.

Recovery must first free both replaceable stores while retaining the before-image journal, then restore both prior raw values and remove the journal. This prevents old-task/new-image intermediate size from blocking rollback forever. Test a capacity-limited store where each old/new pair with journal fits but the mixed pair does not. Failure at any delete/write/commit retains recoverability.

At import reject reserved derived recurrence on ordinary tasks and IDs that fail occurrence encoding. Browser image validation must actually decode or explain unsupported image decoding. Add an undecodable but structurally plausible JPEG regression for both image fields. Preserve category drafts removed by another tab, with safe individual Cancel and whole-manager discard. Announce file validation progress/readiness and one-time post-reload success; optional notification storage failure must never turn committed restore into an error.

Expand browser evidence: actual writer/restore and restore/restore lock contention; fresh empty context restore including custom category, exception and two images; all failure cases must use differing incoming task AND appearance bytes. Existing check expectations remain unchanged in meaning.

KEEP: versioned finite whole-state export, strict existing model validation, explicit replacement checkbox, preview cancellation, draft/image guards, fixed lock order, persistent recovery error, responsive dialog, all existing unit/browser regressions, documentation and no new dependency. Prior implementation is saved only as reference under ignored app/test-results/epic10-iteration1/. Re-derive using the revised spec and preserve these positives; do not blindly restore the known-bad concurrency/read and rollback paths.
## Spec Change Log

- 2026-12-05 review iteration 1: B2/E2 exposed unlocked mixed-generation readers and B6 exposed quota-dependent rollback ordering. Re-derived coherent cached views and capacity-safe recovery; KEEP instructions above preserve validated UX/format/tests. All individual review findings are recorded below.

- 2026-12-05: user selected replacement; finalized confirmation, draft protection and recoverable two-store transaction before freezing intent and starting implementation.

## Review Triage Log

| Finding | Verdict | Evidence / route |
| --- | --- | --- |
| B1 ordinary-task recurrence field | medium | readState preserves it but search consumes it as derived identity; reject reserved recurrence on concrete tasks at import. Patch carried into re-derivation. |
| B2 mixed-generation unlocked readers | high | savedRaw journal/store reads and separate render reads are not protected across tabs. Bad_spec: require a cached coherent view snapshot. |
| B3 removed category draft cancel | medium | categoryList.find can return undefined after replacement; Cancel dereferences name. Preserve orphan drafts with a working discard path. Patch carried. |
| B4 restore success feedback | low | location.reload drops all status and gives no result confirmation. Add one-time success feedback without depending on optional session storage for correctness. Patch carried. |
| B5 validation progress/readiness | medium | asynchronous file decode has no status; preview is not announced. Add live progress/readiness text. Patch carried. |
| B6 rollback capacity ordering | high | previous large tasks plus incoming large image may exceed quota despite each full pair fitting. Bad_spec: remove both replaceable stores before writing journal before-images; retain journal on every failure. |
| B7 decoder unavailable | medium | structural validation alone runs when createImageBitmap is absent. Reject image-bearing backups explicitly if no decoder is available in browser, or provide real decoding fallback. Patch carried. |
| B8 overlapping writers verification | medium | existing test changes a value before apply, never contends locks. Add real two-tab normal-writer/restore and restore/restore tests, plus consistent observing snapshot assertions. Carried into concurrency re-derivation. |
| B9 empty-device browser restore | medium | only memory store exercises empty target. Add fresh context round-trip with custom category and exceptions/photos. Patch carried. |
| B10 identical rollback fixture | medium | browser before and incoming bytes are identical, masking partial rollback. Use materially different incoming values for each failure. Patch carried. |
| E1 malformed series ID | medium | empty task/exception arrays bypass occurrencePrefix; later rendering calls encodeURIComponent on an unpaired surrogate. Validate all series IDs before import. Patch carried. |
| E2 unlocked journal/store read | high | same proven race as B2, independently verified from savedRaw; grouped into coherent-view bad_spec. |
| G1 actual JPEG decoder rejection gap | medium | pre-verified regression gap: AAAA fails header checks, valid canvas fixtures never reject at decoder. Add structurally plausible but undecodable JPEG for both fields; assert no preview/writes. Patch carried. |

## Verification

Planned: round-trip and failure injection tests; isolated Edge download/import at 1440px and 390px; existing 43 unit tests and relevant task, recurrence, search and appearance regressions. Inspect preview and restored appearance screenshots. Physical Android acceptance remains separate.

Matrix audit: export/download, preview/cancel, empty and populated replacement, invalid files, write failure/recovery and drafts/stale tabs are covered by the 7 backup unit tests and backup-check.mjs. All 50 unit tests and backup browser checks at 1440/390px passed; existing task/recurrence/search/appearance checks passed. Review diff is kept in ignored app/test-results/epic10-review.diff because shared system temporary files are inaccessible across agent contexts.



Iteration 2 verification: 52 unit tests and expanded backup checks at 1440/390px passed; task, appearance, recurrence and search browser regressions passed. Every matrix row remains covered. Capacity rollback, actual overlapping locks, fresh-browser imports, decoder failures, differing rollback values and orphan drafts are now directly exercised. Evidence: app/test-results/epic10-iteration2-verification.txt.


### Second review triage

| Finding | Verdict | Evidence / route |
| --- | --- | --- |
| B2-1 same-file reselection | medium | File input retains its value after stale error; native same-file selection need not emit change. Patch: clear input after reading while retaining explicit filename in preview. |
| B2-2 clean appearance panel stale | medium | Listener preserves even clean panels, so background remains old after restore. Patch: refresh clean panel; preserve only real drafts/processing/save. |
| B2-3 missing filename/time | low | Summary omits available timestamp and file identity; direct text addition improves choosing correct backup. Patch. |
| B2-4 extreme recurrence volume | low | The 12 MiB cap can contain a pathological volume of daily series; the existing renderer also lacks a global complexity cap. Ordinary personal use will not approach this case, and adding new record-count policy is not a direct correction. Reject low/non-routine complexity under review rule; no change to approved data limits. |
| B2-5 export busy feedback | medium | Close is blocked while export awaits locks/decoder but controls look enabled. Patch: announce preparation and visibly disable affected controls, restoring them afterward. |
| B2-6 arbitrary hash success | low | #restored alone creates success feedback. Patch: tie one-time notice to operation state, never URL text alone. |
| B2-7 all interval round-trip evidence | medium | Monthly only in backup fixture; add daily/weekly/fortnightly with stopped/retained exceptions and resolved comparison. Patch tests. |
| B2-8 UTF-8/export size boundaries | medium | Existing file.size rejection does not exercise encoded-text/export limit; add multibyte boundary cases. Patch tests. |
| B2-9 rendered consumers evidence | medium | Contention checks inspect cached pair only. Add DOM checks for tasks/categories/search/clean appearance while preserving an active editor draft. Patch tests. |
| B2-10 populated rollback failure | medium | Existing rollback retry starts with null stores. Add interruption at each rollback step with distinct populated before-images, then retry. Patch tests. |
| G2-1 superseded async file | medium | Pre-verified gap: ticket guard has no overlapping-read regression. Add delayed A/new B and close-during-validation cases. Patch tests. |
| E2-1 cancelled async search selection | medium | New await refreshStorage can complete after Close; handler currently still opens editor. Patch generation/open check after await and regression. |

Final patch result: all actionable second-review findings fixed; no implementation findings deferred. File identity/progress, clean-panel refresh, operation-linked notice, cancelled search selection, UTF-8 limits, populated rollback and asynchronous preview regressions were verified. The rejected non-routine extreme-volume suggestion remains outside this implementation. Physical Android and user acceptance remain separate.

Final verification (2026-12-05): parent ran all 53 unit tests successfully, backup browser suites at 1440/390px including every review regression, browser-check, recurrence-check and search-check. Appearance regression initially exposed an obsolete clean-panel expectation; its stale-save fixture now creates a real unsaved colour draft, and appearance-check passed with all existing assertions retained. Final visual inspection: desktop preview readable; prior mobile screenshots inspected. No actual user data was used. Local completion only, no push/deployment. Evidence: app/test-results/epic10-final-browser.txt and committed test suites.
