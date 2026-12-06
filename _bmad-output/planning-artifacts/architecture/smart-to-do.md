# Smart To-Do — implemented architecture

Updated: 6 December 2026. This is a retrospective description of the implementation, checked against source version `a8e26fb`; it is not an earlier design approval or a new technology decision.

## Runtime and boundaries

The app uses plain HTML, CSS and browser JavaScript modules. There is no React, Vite build, database server or login. Locally, `node app/server.mjs` serves an explicit allowlist on `http://localhost:5173/`. Vercel serves the static frontend from `app`; visitors do not run the Node server. The published address and localhost have separate browser data.

```mermaid
flowchart TD
  Files[Local Node server or Vercel static files] --> Browser[Browser interface]
  Browser --> Main[main.js: calendar and task workflows]
  Browser --> Appearance[appearance.js: appearance editor]
  Main --> Model[model.js: task rules and projections]
  Main --> Backup[backup.js: backup validation and replacement]
  Main --> Storage[restore-storage.js: coordinated saved state]
  Appearance --> Storage
  Storage --> Local[Browser localStorage]
  Startup[startup.js: recover then initialize] --> Storage
```

## Module responsibilities

| File in `app/` | Responsibility |
| --- | --- |
| `index.html`, `styles.css` | Norwegian interface, dialogs and responsive layouts |
| `main.js` | Month/week/day rendering, task editing, categories, overview, search and backup UI |
| `model.js` | Validation, date/time rules, conflicts, categories, finite recurrence and search projections |
| `appearance.js`, `appearance-state.js` | Image processing, preview/save/cancel and appearance validation |
| `backup.js` | Versioned export/import, preview validation and replacement orchestration |
| `restore-storage.js` | Coherent saved pair, Web Locks, change notifications and recovery journal |
| `startup.js` | Recovery before use, initialization and cross-tab refresh |
| `server.mjs` | Local static-file serving only; no user task persistence |

## Existing invariants

- One task type has an optional local `YYYY-MM-DD` date and either paired same-day times or neither. Only unfinished overlapping tasks conflict; touching endpoints do not.
- Categories have stable identities. Renaming/recolouring does not recreate tasks. Completion and recoverable cleanup are distinct actions.
- Recurrences use finite series plus exceptions, projected for requested date ranges. Browsing does not persist virtual occurrences. An occurrence edit affects one identity; stop preserves the documented history and exceptions.
- UI consumers read the coherent cached task/appearance pair. Coordinated writes acquire task then appearance locks; stale comparisons reject overwrites and failed saves preserve drafts. Unsupported environments retain the explicit limitations in the [app guide](../../../app/README.md).
- Saved task/category data uses `smart-todo.v1`; appearance uses `smart-todo.appearance.v1`. Whole-calendar replacement uses the temporary `smart-todo.restore.v1` before-image journal. Recovery completes before normal use; an unrecoverable journal blocks writes instead of guessing.
- Background images are processed in the browser. JSON backup is a manual transfer, not cloud synchronisation. User text is inserted as text rather than executable markup.

## Limits and verification

There are no application API secrets or external AI calls in the current implementation. AI service, server-side credentials, costs and fixed-response test mode remain Epic 6 decisions after calendar acceptance. No new infrastructure is selected here.

The broad feature check on 5 December covered 57 unit tests plus the browser suites listed in [Epic 11 evidence](../../implementation-artifacts/spec-11-week-overview.md). On 6 December, a small [calendar rendering cleanup](../../implementation-artifacts/spec-cautious-calendar-cleanup.md) consolidated model imports and shared the date/category/archive selection and ordering through `tasksForDate` in `main.js`. Month, week and expanded day call that helper; other projections retain their distinct rules. Module boundaries and storage are unchanged. `main.js` still owns several UI workflows; no module split has been performed. Physical Android and external user acceptance remain separate.

The [September technical plan](../technical-plan-smart-to-do.md) is historical. [technology.md](technology.md) describes another project and is reference material only. Current requirements are in the [PRD](../prds/prd-smart-to-do-2026-09-27/prd.md); delivery status is in the [epic overview](../epics-and-stories-overview.md).
