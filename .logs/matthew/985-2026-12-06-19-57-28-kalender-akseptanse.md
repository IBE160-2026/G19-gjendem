# Samlet kalenderkontroll og eksterne brukertester

## 2026-12-06 kl. 19:57 — Matthew

### Oppgave
Gjennomføre samlet brukertest som tredje oppryddingssteg før videre utvikling. Brukeren bekreftet at to andre personer kan prøve kalenderen.

### Plan
- Kontrollere publisert kalender med ti oppdiktede oppgaver i isolerte nettlesere.
- Dokumentere forventet/faktisk resultat og skille automatikk fra menneskelig brukertest.
- Klargjøre oppdrag og observasjonsskjema for to eksterne deltakere.

### Resultat
Arbeid lagret lokalt i `82af89e`. Ny `app/acceptance-check.mjs` bestod på publisert app ved 1440/390px i Edge: oppretting, datoer, filtrering, uke/måned, konflikt/fullføring, udaterte oppgaver, redigering, rydding/gjenåpning, tidligere uferdige, sletting, ugyldige tider, lagring ved omlasting og sikkerhetskopiens oppgaveinnhold. Ingen JavaScript-sidefeil eller horisontal overflyt. Skjermbilder kontrollert. Ni sentrale publiserte filer samsvarte med lokal kilde.

To innledende kjøringer feilet i testhåndteringen av asynkron avkrysning og skjulte mobilbokser; testen er korrigert til faktisk brukerflyt og siste kjøring bestod. Ingen appkode endret. README og Epic 5-status oppdatert. Resultater i `epic-5-calendar-acceptance.md`, reelle deltakeroppdrag i `epic-5-user-trials.md`. Tidligere punkt om redigering på publisert side lukket med automatisk evidens. Ingen push utført.

### Åpne punkter
- Gjennomføre og registrere de to eksterne testene før samlet menneskelig akseptanse; ingen deltakerresultater foreligger.
- Fysisk Android Chrome og ren oppstart etter README gjenstår; automatisert mobilbredde erstatter ikke dette.

