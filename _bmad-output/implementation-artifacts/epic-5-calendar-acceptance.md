# Samlet kalenderkontroll — Epic 5.1

**6. desember 2026: automatisk ti-oppgavers kontroll bestått på publisert app.** Dette er teknisk akseptanseevidens, ikke en gjennomført ekstern brukertest eller endelig godkjenning av Epic 5.

## Miljø og reproduksjon

- Adresse: https://g19-gjendem.vercel.app/.
- Windows, Node 24.22.3, installert Microsoft Edge via Playwright, isolerte nettleserprofiler uten ekte brukerdata.
- Visningsområder: 1440 × 1000 og 390 × 1000. Fast testdato 6. desember 2026 kl. 12, Europe/Oslo.
- Kjør `node app/acceptance-check.mjs` fra repoets rot etter [oppsettet for Playwright](../../app/README.md). Testen bruker publisert side som standard; `ACCEPTANCE_URL` kan settes til lokal adresse.
- Rapport, oppdiktede sikkerhetskopier og skjermbilder skrives under ignorert `app/test-results/acceptance-*`.
- Lokalt utgangspunkt: `1af5081`. Publiserte `index.html`, `main.js`, `model.js`, `styles.css`, `startup.js`, `restore-storage.js`, `backup.js`, `appearance.js` og `appearance-state.js` ble sammenlignet med lokal kilde; alle ni samsvarte etter normalisering av linjeskift og avsluttende blanktegn. Dette er ikke en kontroll av alle deploy-filer eller en avlest Vercel-commit.

## Testdata

Alle oppgavene opprettes via skjemaet, med beskrivelsen «Fiktiv akseptansetest».

| Oppgave | Kategori | Dato | Tid |
| --- | --- | --- | --- |
| Rapport | Jobb | 2026-12-06 | 09:00–10:00 |
| Telefonmøte | Jobb | 2026-12-06 | 09:30–10:30 |
| Lese pensum | Skole | 2026-12-07 | 12:00–13:00 |
| Hente barna | Familie | 2026-12-08 | 16:00–16:30 |
| Handle mat | Familie | 2026-12-06 | Uten tid |
| Bestille time | Ellers | Uten dato | Uten tid |
| Levere utkast | Skole | 2026-12-05 | Uten tid |
| Sende referat | Jobb | 2026-12-04 | Uten tid |
| Neste måneds avtale | Ellers | 2027-01-04 | 14:00–15:00 |
| Rydde bod | Familie | 2026-12-12 | Uten tid |

## Forventet og faktisk resultat

Begge bredder bestod alle kontrollene nedenfor.

| Kontroll | Forventet | Faktisk |
| --- | --- | --- |
| Oppretting og omlasting | Ti oppgaver, samme lagrede verdier etter omlasting | Bestått |
| Datoer og månedsgrense | Desemberoppgaver på riktig dato; januaroppgaven kan finnes og åpnes | Bestått |
| Kategorifilter | Jobb viser bare jobboppgaver; filteret kan fjernes | Bestått |
| Måned/uke og overlapp | Begge visninger viser to konflikter; fullføring fjerner konflikten | Bestått |
| Udatert oppgave | Bestille time kan få dato uten ny identitet | Bestått |
| Redigering | Ny tittel beholdes | Bestått |
| Rydd side og Fullført | Fullført oppgave kan ryddes og gjenåpnes | Bestått |
| Tidligere uferdige | To oppgaver blir én etter fullføring; siste kan flyttes til fremtidig dato | Bestått |
| Sletting | Rydde bod fjernes, ni oppgaver gjenstår | Bestått |
| Ugyldig tid | Slutt før start avvises med melding; lagret sluttid beholdes | Bestått |
| Lagring og sikkerhetskopi | Omlasting bevarer sluttresultatet; nedlastet JSON inneholder de samme oppgavene | Bestått |
| Sidebredde og kjørefeil | Ingen horisontal overflyt eller JavaScript-sidefeil | Bestått |

## Observasjoner og begrensninger

Skjermbilder er visuelt kontrollert. PC viser hele måneden innen testhøyden. Mobil viser hele ukebredden, men krever vertikal rulling og forkorter oppgavenavn. Testpersonene bør vurdere om det er lett å åpne riktig oppgave.

To innledende testkjøringer stoppet på testselektorer: avkrysning oppdaterer kortet asynkront, og mobil skjuler avkrysningsbokser i månedsrutene. Testen ble korrigert til å vente på lagret tilstand og åpne dagens timeplan på mobil, slik brukerflyten er utformet. Ingen appkode ble endret. Siste kjøring bestod begge bredder.

Dette er ikke fysisk Android/Chrome, berørings-/skjermtastaturtest, full gjennomgang av tilgjengelighet, ren installasjon eller nettleseromstart. Lagring er her kontrollert ved sideomlasting. Import/gjenoppretting, gjentakelser og bakgrunnsendringer har egne tidligere kontroller og ble ikke kjørt på nytt i denne testen.

Brukeren har bekreftet at to andre personer kan teste. [Oppdrag og resultatskjema for dem](epic-5-user-trials.md) er klart; ingen deltakerresultater er registrert ennå. Epic 5.2 og 5.3 og samlet menneskelig godkjenning står fortsatt åpne.
