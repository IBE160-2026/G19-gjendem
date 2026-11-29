# Epic 4 — Norwegian holiday acceptance

Date: 29 November 2026. Scope: Story 4.1 / PRD FR-16. Local acceptance; not a production or user-trial signoff.

| Requirement | Evidence | Result |
|---|---|---|
| 12 named fixed and movable holidays | holidays.test.mjs: full 2026 fixture, 2027 Easter and Pentecost dates | Passed |
| Coinciding names retained | 17 May 2027: Constitution Day and Whit Monday; unit/browser checks | Passed |
| Coverage 1900–2099, no shifted dates | Every supported year's count, Easter range/Sunday; 2027 DST boundary | Passed |
| Red date, names and Norwegian flag, today's indication | holidays-check.mjs and inspected custom dark/red-image screenshot | Passed |
| Task entry, filtering, expanded-day access and storage preservation | holidays-check.mjs | Passed |
| Both coverage edges and return navigation | 2099→2100 and 1900→1899; visible explanation, task editor works, records unchanged | Passed |
| Dense holiday names and PC fit | desktop-fit-check.mjs | Passed |

Fresh checks: 26 model/appearance/holiday/past-task unit tests; holiday browser suite; desktop-fit browser suite. Earlier 29 November full-app verification is recorded separately in spec-3-5-rounded-cards.md.

One regression found: the compact desktop stylesheet hid all hint paragraphs, including the required unsupported-year explanation. Mark the coverage warning explicitly and keep it visible. Boundary tests prevent recurrence. Unsupported years may require extra page space for the explanation.

Independent dated fixtures rechecked against [Time and Date Norway 2026](https://www.timeanddate.no/merkedag/norge/2026) and [2027](https://www.timeanddate.no/merkedag/norge/2027) on this date. Their named public-holiday dates match the fixtures. The USNO algorithm-source fetch timed out; no new review of that source is claimed. The original implementation record retains its algorithm rationale and independent all-year comparison.

Scope remains current annual rules, not historical legislation, every Sunday, holiday eves or all official flag days. Holiday records never enter saved task data. Epic 5 owns remaining external-user, production and native-zoom checks.
