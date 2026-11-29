# Gjentakende oppgaver – Epic 8

## 2026-11-29 kl. 21:12 — Matthew

### Oppgave
Implementere Epic 8 med daglig, ukentlig, annenhver uke og månedlig gjentakelse. Brukeren bekreftet siste dag i korte måneder og stopp etter lokal i dag med bevaring av historikk, fullførte og individuelt redigerte framtidige forekomster.

### Plan
Ferdigstille [implementasjonsplanen](../../_bmad-output/implementation-artifacts/spec-8-recurring-tasks.md), bygge serie og enkeltforekomster, gjennomføre uavhengig gjennomgang og teste gammel og ny funksjonalitet.

### Resultat
Stories 8.1–8.5 er implementert lokalt i commit 4a86770. Gjentakelse velges på nye daterte oppgaver. Endring, flytting, sletting og avkrysning gjelder én forekomst. Egen stoppknapp bevarer avtalte oppgaver. Kalenderen viser senere måneder uten å lagre uendelig mange kopier; kommende gjentakelser har 90-dagers forhåndsvisning, og tidligere uferdige oppgaver har eksakt antall og perioder med navigasjon.

Uavhengig gjennomgang avdekket feil ved framtidige konflikter, historikknavigasjon, fokus, periodeforklaring og oppslag i mange unntak. Alt er rettet; også fokus ved midnatt er bevart. 37 enhetstester og 21 nettleserkontroller består, med isolerte fiktive data og PC-/mobilbredder. PRD, UX, README og epic-oversikten er oppdatert. Etter brukerens uttrykkelige forespørsel ble siste kode, plan og dokumentasjon pushet til origin/main 29. november 2026 (til og med 5beca62, funksjonscommit 4a86770). Vercel-publisering er ikke kontrollert i denne oppfølgingen. Brukerens kalenderdata er ikke endret av testene.

### Åpne punkter
- Brukeren prøver gjentakelsene og gir tilbakemelding på arbeidsflyten.
- Fysisk Android Chrome-kontroll fra Story 7.5 gjenstår; ta med gjentakelsesfeltet. Automatisert mobilkontroll erstatter ikke dette.
