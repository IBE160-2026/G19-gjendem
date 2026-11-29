# Epic 7 responsive verification — 29 November 2026

## Delivered scope

FR-19 / Stories7.1–7.4: seven-column mobile month, two compact previews with exact remaining count, near-full-screen native day dialog, untimed tasks above timetable, upcoming periods below calendar, desktop layout preserved and extra width on larger monitors. Day/editor nodes move across the1000px breakpoint without recreating unsaved inputs. Past-task editor retains modal priority. Status/failure feedback is mirrored inside the mobile dialog. No storage/schema or synchronisation change.

## Automated evidence

- `node --test app/model.test.mjs app/appearance.test.mjs app/holidays.test.mjs app/past-unfinished.test.mjs`:26 passed.
- `node app/responsive-check.mjs`: passed in Edge Chromium158.0.4370.33 with mobile/touch emulation, DPR2, Europe/Oslo. Portrait320x740,360x800,412x915; landscape915x412; tablet768x1024; boundary1000x700; shortened360x360 viewport; PC1366x768 and1920x1080. This is desktop Chromium emulation, not an Android Chrome device test.
- Checks: five/six-week grid; all seven columns/no horizontal page or day-dialog overflow; date digits; two previews/count/filter; holiday flag/today/conflicts; all day tasks and untimed ordering; create/edit/complete; failed completion feedback; unsaved discard protection; resize with draft; previous/next month; landscape image preview/save; saved task/appearance preservation; past editor priority during narrowing; no JS errors.
- `desktop-fit-check.mjs`, `browser-check.mjs`, `timetable-check.mjs`, `past-actions-check.mjs`: passed. Existing PC first-screen fit, task CRUD/storage errors/stale edits, timeline rules and past-task actions remain intact.
- Responsive screenshots: app/test-results/mobile-month.png, mobile-month-viewport.png and mobile-day.png (ignored generated test evidence). Visual inspection caught crowded date/add controls; narrow screens now stack them. Day-dialog untimed tasks and full titles remain readable. Existing PC desktop-fit image and bounds checks preserve left overview, controls and inline day; added monitor width does not enlarge fonts.

## Remaining acceptance — Story7.5

The user primarily uses Android Chrome. Test on the actual phone after publication: opening/closing days, touch selection, typing with the real on-screen keyboard, time chooser, orientation changes and comfortable text sizes. The360x360 test demonstrates reachable save controls in a shortened viewport but does not emulate keyboard behaviour fully. Actual Android version/device and Chrome version must be recorded then. User visual approval of the mobile result is pending. Epic7 remains in progress until this check; broader Epic5 user trials and AI remain separate. No deployment was performed in this task.
- Additional regressions passed: sidebar-check.mjs, completed-check.mjs, category-acceptance-check.mjs, appearance-acceptance-check.mjs and holidays-check.mjs. These retain the established shared feature rules; the responsive-specific flows are exercised by responsive-check.mjs.
