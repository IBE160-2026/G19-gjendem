---
title: 'Epic 8: Recurring tasks'
created: 2026-11-29
status: implemented-awaiting-user-acceptance
implementationStatus: implemented-locally
---

# Epic 8 — Recurring tasks

## Goal and confirmed choices

Create a regular activity once and keep seeing its occurrences until explicitly stopped. The user authorised starting this epic on 29 November 2026, while physical Android acceptance for Epic 7 remains separately pending. This supersedes the earlier suggested Android-first sequence and historical recurrence exclusions for this extension; it does not authorise AI work.

- Frequencies: daily, weekly, fortnightly and monthly.
- Editing changes only the selected occurrence in the first version.
- Completion affects only the selected occurrence.
- No required end date: recurrence continues until the user stops it.
- Existing single tasks, categories, calendar, time rules and local storage must remain usable.

## Story 8.1 — Create a recurring activity

As a user, I want to select repetition in the existing task form, so I can enter a regular activity once.

- Given a new task, the default remains no repetition.
- Given a dated task, offer the four confirmed frequencies.
- Given no date, explain that repetition needs a start date.
- Given a recurring task with valid times or no times, retain the existing same-day time rules and optional description/category.
- Given a failed save, retain the form and report failure without partial creation.

## Story 8.2 — Display and retain occurrences

As a user, I want occurrences to appear in the calendar and task overviews on their scheduled dates.

- Given a recurring activity, calendar navigation and reopening must not duplicate occurrences or silently terminate the series.
- Given different views of the same occurrence, retain its identity and status consistently.
- Given daylight-saving changes, keep the chosen local date/time rather than drifting by an hour or day.
- Monthly anchors clamp to the last day of short months and return to the original day later.
- Use finite queries for an unbounded series; never try to store an infinite set of tasks. Any bounded upcoming preview must clearly explain its range and provide access to later dates.

## Story 8.3 — Handle one occurrence independently

As a user, I want to edit, complete or remove one occurrence without changing the others.

- Given an edited occurrence, change only that occurrence, including when its date is moved.
- Given completion, reopening or cleanup, preserve other occurrences and series settings.
- Given deletion of one occurrence, do not recreate it on reload or month navigation.
- Given concurrent edits or failed writes, preserve the established stale-edit checks and unsaved-draft protection.
- Do not add bulk series editing in this version.

## Story 8.4 — Stop repetition

As a user, I want a separate, explicit stop action so the activity no longer repeats.

- Distinguish stopping repetition from editing/deleting a single occurrence.
- Preserve historical/completed occurrences; explain the exact affected date range before confirming.
- Preserve saved state if stopping fails. Reloading must not restart a stopped series.
- Stop after real local today, retaining today, past, completed and individually edited future occurrences. Completed future occurrences retained at stopping remain available even if later reopened. A stopped series cannot be restarted; create a new series instead.

## Story 8.5 — Verify recurrence across existing features

- Verify daily/weekly/fortnightly/monthly dates, leap years, short months and daylight-saving boundaries.
- Verify persistence, independent changes, stop semantics, conflicts, upcoming/past review, cleanup and filtering.
- Verify task editing on PC and the mobile dialog, including error recovery and unsaved drafts.
- Update PRD/UX/README and record expected versus actual results. Existing single-task data must remain readable without automatic destructive migration.

## Confirmed decisions — 29 November 2026

1. Clamp monthly dates to the last day of short months, retaining the original anchor.
2. Stop untouched occurrences after local today, preserving history, today, completed occurrences and individually edited future occurrences. Completion alone is not a content edit. No restart or bulk editing.

## Delivery status

Stories 8.1–8.5 are implemented locally, independently reviewed; user acceptance remains. The model stores finite series and dated exceptions; navigation is read-only and expands only requested ranges. Upcoming recurrence previews cover 90 days with explicit calendar access to later dates. Past review retains exact totals and oldest-first 90-day pages, with earlier/later and oldest navigation. Existing single tasks remain single.

Automated verification: 37 unit tests passed, including 11 recurrence cases; the recurrence Edge check passed at 1440px and 390px with fictional isolated data. It covers creation/validation, failed saves, draft resizing, future navigation, moved/deleted/completed occurrences, stop persistence and paged ancient history. All 20 existing browser regression checks passed; details are recorded in the implementation spec. Physical Android keyboard/touch acceptance, wider Epic 5/7 checks and production deployment are not claimed.
