# V1.1 · Dialogdoktor – Lieferbericht

Kennung I48 · ausschließlich Web/PWA · Auftrag des Anwenders vom 25.12.2026 nach gemeinsamer Ideenrunde.

- Öffentliche App: <https://larseickstaedt.de/Stromscript/>
- Sichtbare Version: **V1.1**
- Programmcommit: `5b30c78d080e844e36f8a38de7fc47421a7b4428` ([PR #75](https://github.com/StromschlagProductions/Stromscript/pull/75))
- Veröffentlichung einschließlich öffentlicher Nachprüfung: [Lauf 51762571978](https://github.com/StromschlagProductions/Stromscript/actions/runs/51762571978), erfolgreich am 25.12.2026

## Geliefert

**Werkzeuge → Dialogdoktor …** mit vier Bereichen: „Wer spricht?“, „Wiederholungen“, „Lange Reden“ und „Erklärstellen“. Hinweise springen zur markierten Stelle, nennen Möglichkeiten und lassen sich mit „Gewollt“ oder „Gehört zur Figur“ dauerhaft im Projekt abhaken. Hilfe: Kapitel „Dialogdoktor“.

## Nachweise

- `web/tests/dialog-doctor.spec.ts` mit synthetischen Skripten: Auswertung, Bedienung, unveränderter Skripttext, Speichern, Rückgängig, Neustart, Handygröße. In Chromium und WebKit am Quellstand, am gebauten Paket und an der öffentlichen App.
- Aufnahme mit synthetischem Skript: [Lange Reden](v1-evidence/05-dialogdoktor-synthetisch.png).
- Die Schwellen wurden an drei privaten Originalen ausschließlich lokal abgestimmt. Kein Inhalt daraus liegt in diesem Repository.

## Grenzen

- Zählt und vergleicht nur. Ob ein Dialog gut klingt oder eine Erklärung nötig ist, beurteilt er nicht; Fehlhinweise sind möglich.
- Spitznamen und Anreden ohne Namen erkennt „Wer spricht?“ nicht. Berufsbezeichnungen werden übersprungen.
- Handygröße nachgestellt, nicht an echten Geräten geprüft.
- Der Duktus-Check (I49) ist für V1.2 vorgemerkt und nicht enthalten.
