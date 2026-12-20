# I02 – Rechtschreibung · Prüfstand 20.12.2026

Ausgang: aktueller Produktbranch `feature/web-workplace-publication`, vollständiger Commit `9fc9989342594480d19d755385adf409d61da8ec`. Remote-Heads, offene PRs, aktuelle Actions-Läufe und unveränderte lokale Ausgangskopie vor Beginn geprüft. Separater Worktree `/workspace/Stromscript-spellcheck`, Branch `feature/web-spellcheck`. Sprachvorarbeit gezielt aus `8be131f62fc5169bfb9e9092c5907c9b0505c4e9` übernommen. Keine pauschalen Merges, keine fremden Änderungen ersetzt.

Die vollständige Bedien-/Speicher-/Synchronisationsbeschreibung steht in [RECHTSCHREIBUNG.md](RECHTSCHREIBUNG.md). I02 im Katalog konkretisiert, spätere Sprachwünsche erhalten. Keine allgemeinen Projektlizenzentscheidungen. Nur synthetische Daten in Prüfungen und Bildern.

## Ergebnis

Deutsche Hunspell-Prüfung mit Worker/Absatz-/Wortcache, reinen Editor-Dekorationen, bedarfsgesteuerten Vorschlägen, korrigierbarem Einzelvorkommen und Undo/Redo. Einmal ignorieren ist an Dokument, Absatz, Text und Offset gebunden. Ein persönliches Wörterbuch mit atomarer IndexedDB-Ablage, Tababgleich, Entfernen/Suche/Import/Export. Konto-/Speicherortgebundener optionaler Drive-Abgleich mit versionierten Löschständen und CAS/Rücklesen. Touch über Bearbeiten → Wortaktionen. Hilfe und Abschalter sind in der App erreichbar.

Tastatur: **Strg+Umschalt+F7** lernt, **Strg+Umschalt+F8** springt zur nächsten Fundstelle. Mac: Control, gegebenenfalls Fn. Die Funktionstastenalternativen vermeiden sowohl Browseradresszeile als auch bekannte Edge-/Safari-Belegungen von Strg/Cmd+Umschalt+L. Menü-/Touchwege sind unabhängig davon verfügbar.

Die ursprüngliche Formulierung mehrerer Wörterbuchscopes gehört zur isolierten Vorarbeit und wird hier ausdrücklich nicht angeboten. Kein Thesaurus-, Such-/Ersetzungs-, Grammatik-, KI- oder nativer Ausbau. Spielzeitkern und PDF-/Produktionsmodule wurden fachlich nicht verändert. Keine öffentliche Veröffentlichung, kein Produktmerge, kein neues Windowsartefakt.

## Nachweise

Der Stand dieses Abschnitts wird nach den tatsächlichen Prüfungen ergänzt. Frühe gezielte Läufe enthielten auch korrigierte Testansteuerungen (Menürolle `menuitem`, reale Absatz-`id`, Fixture-Arbeitsverzeichnis und asynchrones Drive-Rücklesen); sie sind keine vollständige Produktqualifikation.

- Node 24, gepinnte npm-Abhängigkeiten; TypeScript und Vite-Produktbuild bestanden.
- Echte Hunspell-Vektoren und 12.001 synthetische Absätze im Kern: 12.001 unbekannte Wörter erkannt; unverändert 12.001 Absätze wiederverwendet; nach einer Änderung genau **1 Absatz / 12 Tokens** neu geprüft, 12.000 wiederverwendet. Erster lokaler Beispielmesslauf: 316,3 ms erste Prüfung, 48,3 ms unverändert, 17,4 ms inkrementell. Das ist eine CPU-/Prozessmessung, keine allgemeine Gerätegarantie und kein Ersatz der Schreibbudgets.
- Lokale Chromium-Editor-/Wörterbuchtests und bestehende betroffene Verträge: Ergebnisse folgen unten.
- Drive-Transport-/CAS-/Fehler-/Konto-/Löschtests sind **simuliert**, keine echte Google-Kontoabnahme.
- WebKit-Browserdownload in dieser Cloudinstanz wurde von der Domainrichtlinie mit HTTP 403 gesperrt. Die eigens vorbereitete GitHub-CI führt dieselben neuen Fälle und echte gebaute Offline-Neustarts in Chromium und WebKit aus.

## Verbleibende praktische Abnahmen

**Nicht behauptet:** echter Google-Konto-/Zweitgeräteabgleich, persönliche iPad-/Safari-Abnahme, umfassende aktuelle Wörterbuchabdeckung, Persistenz unter Betriebssystem-Speicherdruck oder identische Wirkung beliebiger Browsererweiterungen. Ein privater, bereits autorisierter Drive-Speicherort und die bewusste Wörterbuchzuordnung sind erforderlich. Kontowechsel überträgt keine Liste automatisch. Die Implementierung fordert keine neue externe API-Konfiguration oder zusätzlichen OAuth-Scope.

Das vollständige unveränderte Web-Veröffentlichungsgate bleibt vor einem später ausdrücklich autorisierten Produktdeployment erforderlich. Dieser Auftrag stellt den eigenen Branch/PR zur Prüfung bereit.
