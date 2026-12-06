# Forsiktig kodeopprydding

## 2026-12-06 kl. 20:22 — Matthew

### Oppgave
Utføre oppryddingssteg 4: en forsiktig kodeopprydding uten å endre kalenderens oppførsel.

### Plan
- Undersøke gjentakelser og eksisterende tester, avgrense til felles oppgaveutvalg i måneds-, uke- og dagsvisning.
- Følge [oppryddingsspesifikasjonen](../../..//_bmad-output/implementation-artifacts/spec-cautious-calendar-cleanup.md), kontrollere endringen uavhengig og kjøre relevante tester lokalt.

### Resultat
Commit `e1a5d5c712a1561b3982007aa1ca4fb840c1a73c` samler tre like dato-/kategori-/arkivfiltre med sortering i `tasksForDate`, og grupperer importene fra model.js. Ingen lagrings-, visnings- eller datamodellendring. Arkitekturbeskrivelsen er oppdatert.

57/57 enhetstester bestod før og etter endringen. Ukevisning ved 1440/390px, timeplan og samlet ti-oppgavers akseptansekontroll ved 1440/390px bestod mot localhost. Første nettleserforsøk fikk ikke kontakt med serveren i et annet kjøringsmiljø; riktig servermiljø løste dette. Testene er ikke endret. Uavhengig gjennomgang fant to dokumentasjonspunkter, begge fulgt opp med kjørekommandoer/resultater og arkitekturoppdatering. Ingen kodefeil funnet eller funn utsatt. Ingen push eller publisering.

### Åpne punkter
Ingen nye fra oppryddingen. Eksisterende eksterne brukertester, fysisk Android og ren README-oppstart står fortsatt åpne i issues.md.
