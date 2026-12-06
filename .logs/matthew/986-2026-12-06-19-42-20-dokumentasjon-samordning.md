# Samordne dokumentasjonen

## 2026-12-06 kl. 19:47 — Matthew

### Oppgave
Brukeren ba om første rydderunde etter gjennomgang av sensorveiledningen: samordne dokumentasjon før videre funksjonsbygging.

### Plan
Kontrollere gjeldende brief, PRD, epic-oversikt og teknisk dokumentasjon mot kode og tidligere akseptanse. Beholde historiske spor, skille gjeldende status fra eldre forslag og kontrollere lenker og formuleringer.

### Resultat
Commit 6185cb4 oppdaterer brief og PRD med levert funksjonalitet, gir eksisterende ukevisning FR-23 og samler status for Epic 1–11. Eldre detaljert epic-plan og Vite-forslag er merket historiske. Dokumentet om Pytagoras Forlag er beholdt som tydelig merket referanse; ny [implementert arkitektur](../../../_bmad-output/planning-artifacts/architecture/smart-to-do.md) beskriver vår faktiske app og er ærlig merket som etterfølgende dokumentasjon av eksisterende kode. UX-dokumentene har leseveiledning om daterte endringer og uavsluttet opprinnelig arbeidsflyt. Gammelt utsatt mobilimplementeringspunkt er lukket, mens fysisk enhetstest fortsatt er åpen. README lenker til gjeldende arkitektur/status. Brukeren ba deretter om README-forenkling med tydelig publisert applenke. Commit 2987858 forkorter forsiden, beholder https://g19-gjendem.vercel.app/ øverst og samler funksjoner, oppstart, tester, begrensninger, status og dokumentlenker. Detaljert valgfri Playwright-oppskrift ligger i appguiden. Relative fillenker og whitespace er kontrollert; ingen appkode endret, tester eller ny ren-maskin-installasjon kjørt.

Uavhengig dokumentkontroll fant to formuleringer som ble rettet. Kontrollerte relative fillenker i endrede dokumenter: ingen brutte lenker. Whitespace-kontroll bestod. Ingen appkode eller brukerdata endret; tester ble ikke kjørt på nytt. Testtallet 57 er tydelig knyttet til dokumentert kjøring 5. desember. Lagret lokalt, ikke pushet.

### Åpne punkter
- README er forenklet. Samlet sporbarhet fra krav/story til kode, test og konkrete KI-beslutninger gjenstår som eget arbeid.
- Tidligere åpne kalender-/bruker-/Android-tester og KI-planlegging består i issues.md; ingen nye akseptanser er hevdet.
