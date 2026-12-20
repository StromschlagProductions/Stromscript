# I03 / I23 / I24 · manuelle externe Ideenberatung

**Vollständig integriert, veröffentlicht und öffentlich nachgeprüft am 20.12.2026.**

Nutzbare App: **https://larseickstaedt.de/Stromscript/** · Einstieg: **Story Forge → George & Steven fragen …**. Tatsächlich ausgelieferter Programmcommit **`d61c3bea427767d937893edc9bc31b8d3d59cbbb`**, Produktbranch `feature/web-workplace-publication`. [PR #53](https://github.com/StromschlagProductions/Stromscript/pull/53) ist integriert. [Regulärer Web-Lauf 50683300584](https://github.com/StromschlagProductions/Stromscript/actions/runs/50683300584) ist erfolgreich, einschließlich tatsächlicher öffentlicher Nachprüfung.

## Bedienung und Umfang

Derselbe Ideenpool in Story Forge und rechts neben dem Skript unterstützt zuschaltbare Einzel-/Gesamtauswahl, Umschaltbereiche, Anzahl und Fertig; Schreiben und Umsortieren bleiben erhalten. Bei den vorhandenen Porträts führen drei Aufgaben oder eine eigene Frage zum gemeinsamen Dialog. Er enthält eine überprüfbare Poolreihenfolge, ausdrücklich optionales Erzählmodell, Antwortumfang und vollständig bearbeitbaren Prompt mit manuellem Kopierweg.

Gespeicherte Aufträge enthalten Kennung, Versionen, Projektbezug, tatsächlichen Prompt und vollständige damalige Ideen-Snapshots. Mehrere manuell mitgebrachte Antworten besitzen editierbare Quellen. Der begrenzte Vertrag `stromscript.feedback` Version 1 weist falsche, mehrdeutige oder beschädigte Rückgaben vor Änderungen ab; vollständiger Originaltext und Begleittext bleiben erreichbar.

Das helle serifenlose Notizbuch zeigt vollständige Beratung, Fragen und Vorschläge. Vorschläge beginnen abgewählt. Bewusste Übernahme erzeugt neue Ideen, überprüfte Alternativfassungen oder Anmerkungen mit Herkunft, Begründung und Recherchevorbehalten. Erneute Konfliktprüfung schützt aktuelle Autorenfassungen; eine sichere neue Alternative bleibt möglich. Keine automatische Löschung, Umordnung oder Variantenverschmelzung. Eine Übernahme ist ein atomarer Ideen-Undo-/Redo-Schritt samt Übernahmemarkierungen. Duplikate werden erkannt; markierte Prosa lässt sich nach bearbeitbarer Vorschau als eigene Idee übernehmen.

Native Dateien bleiben Version 2. Optionale private Projektablage, stabile IDs, unbekannte zulässige Felder und bestehende Speicher-/Offlinewege bleiben erhalten. Die parallelen Minuten-/Runtime-Projektionen und Formatfarben wurden regulär integriert und erhalten. Keine Änderung der Spielzeitsemantik, Skriptschrift oder PDF-Geometrie. Ausschließlich Web/PWA, keine Windows-Builds. [Bedienung und vollständiger Datenvertrag](IDEAS_CONSULTATION.md).

## Nachweise auf dem tatsächlichen Programmstand

| Prüfung | Beobachtetes Ergebnis |
| --- | --- |
| Vollständige Chromium-/WebKit-Matrix | 795 bestanden, 147 bestehende bedingte Überspringungen; 31,9 Minuten |
| Papierstart und Auswahl-/Story-Forge-Wechsel | 4 Startfälle und 20 wiederholte Wechselprüfungen bestanden |
| Gebaute Offline-Fachbereiche | Offline-Paket 6, Übersicht 2, Navigation 14, Minuten/Farben 2, Phasenband 6; Story Forge 37 bestanden / 5 bestehende bedingte Überspringungen |
| Neue Beratung im gebauten Offline-Paket | 18 Fälle in beiden Engines bestanden |
| Echtes wartendes PWA-Update | 2 Fälle: öffentliches Altprogramm `6d1907b` → `d61c3be`, bestehende Ideen/Metadaten erhalten; neue Notizen und Übernahmestände nach Offline-Prozessneustart erhalten |
| Schreibfluss | Langdokument-Eingabe und alle unveränderten Grenzwerte bestanden; P95 32 ms über 432 Zeichen |
| Alle angebotenen Zoomstufen | 125 / 150 / 100 / 200 / 50 / 75 Prozent bestanden; P95 39 / 37 / 39 / 33 / 44 / 39 ms, alle übrigen Grenzen ebenfalls eingehalten |
| Kompatibler Rückfall vor Veröffentlichung | 3 Fälle bestanden; vorbereitetes Paket und vorheriger öffentlicher Stand gesichert |
| Öffentliche Identität und Grundfunktion | HTTPS 200, exakter Programmcommit und Einstieg, 83 Dateien geprüft; lokale/offline Speicherung, Ideen, Modelle und PDFs mit eingebetteten Schriften bestanden |
| Öffentliche Browserabnahme | Papier 2, Menüs/Exporte 8, Übersicht 2, Rechtschreibung/Wörterbuch/Offline 34, Minuten/Farben/PDF 2 und neue Beratung 18: alle 66 Fälle bestanden |
| Tatsächliche öffentliche Chrome-PWA | Installiert und eigenständig gestartet; echte Clipboard-Rücklesung, Auftrags-Snapshots, vollständige Antwort/Quelle, geprüfte Übernahme, erhaltene IDs/Metadaten und Offline-Neuladen bestanden |

Die neue Beratungsabnahme umfasst außerdem mehrere Quellen, fehlerhafte Formate, Konflikte, atomare Übernahme/Undo/Redo, Dateiexport/Wiederöffnung, Projektwechsel und verspätete alte Bedienelemente, Tastatur sowie schmale Touchansicht. Ein unabhängiger PyMuPDF-Textvergleich vor/nach Übernahme bestätigt unveränderten Skriptinhalt und PDF-Geometrie. TypeScript und Produktionsbuild bestanden. [Fach-Vorqualifikation: 8 Vertragsfälle, 18 gebaute Browserfälle, 2 Updates und installierte PWA](https://github.com/StromschlagProductions/Stromscript/actions/runs/50672182223); [vollständige PR-Vorqualifikation](https://github.com/StromschlagProductions/Stromscript/actions/runs/50672182173).

[Maschinenlesbarer Prüfbeleg](ideas-consultation-evidence/qualification.json), [öffentliche Programmprüfung](ideas-consultation-evidence/public-check.json), [öffentliche PWA-/Clipboard-/Offline-Belege](ideas-consultation-evidence/public-pwa-proof.json). Beide tatsächlichen öffentlichen PWA-Aufnahmen wurden anhand Bytezahl und Prüfsumme geprüft und visuell angesehen: [Notizbuch](ideas-consultation-evidence/public-notebook.png), [Vorschläge und Fassungsvergleich](ideas-consultation-evidence/public-suggestions.png). Große, schmale und Touchaufnahmen wurden ebenfalls angesehen. Sämtliche Inhalte sind synthetisch.

## Relevante Korrekturen und fehlgeschlagene Vorläufe

Korrigiert und abgesichert wurden zu große Dialogporträts, zu helle Notizbuchbeschriftungen, Verlust unbekannter Felder im bekannten Herkunftsumschlag, veraltete Auswahlbeschriftungen nach aktivem Umsortieren sowie das Abwarten des tatsächlich geschlossenen App-Fensters im Update-Test.

Der vorhandene B30-Ziehtest konnte eine etwa 13 Pixel veraltete frühe Mauskoordinate verwenden. Er wartet nun auf den vorhandenen Timeline-Bereitschaftszustand und fährt den Punkt nativ an. Danach zehn von zehn gezielten Durchläufen bestanden; ursprüngliche Vorschau-/Minuten-/Positions-/Speicherassertionen und Timeouts bleiben erhalten. Planung und Berechnung wurden nicht verändert.

Der erste Produktlauf auf `b2e7272` scheiterte an einem einzelnen 30-s-WebKit-Paginierungstimeout (794 bestanden / 147 bedingt übersprungen / 1 fehlgeschlagen). Die Ursache blieb unbewiesen; gezielte unveränderte Wiederholungen und die abschließende vollständige Matrix bestanden. Sein Wiederanlauf zeigte eine konkrete Start-Testlücke: „pagination=ready“ gilt auch im leeren Arbeitsplatz und konnte vor dem asynchronen Dateiimport akzeptiert werden. Eine kontrollierte Dateilesesperre belegte diesen Zustand. Die Prüfung wartet nun zusätzlich auf den gespeicherten Import und alle 2.052 Absätze; sämtliche ursprünglichen Fristen und Papier-/Geometrie-/Undo-Assertions bleiben erhalten. [Kausalbeleg](ideas-consultation-evidence/import-ready-causal-proof.json). Danach zehn lokale Chromium- und zwanzig WebKit-Startfälle sowie fünf Paginierungsfälle bestanden ([gezielte Qualifikation](https://github.com/StromschlagProductions/Stromscript/actions/runs/50682609267)). Anwendungscode gegenüber dem bereits vorqualifizierten `c4d6b83` unverändert.

Der erste öffentliche Abschlusslauf meldete einmal eine nicht geladene Originalschrift beim ersten WebKit-Menüfall; sieben weitere Menüfälle und die vollständige Dateiprüfung bestanden. [Gezielte unveränderte Nachprüfung](https://github.com/StromschlagProductions/Stromscript/actions/runs/50688770961): fünf von fünf Durchläufen bestanden, jeweils alle vier Originalschriftschnitte geladen, keine gemeldeten Netzwerk-/Browserfehler. Ursache des Einzelereignisses unbewiesen. Ausschließlich der fehlgeschlagene öffentliche Job wurde wiederholt; erfolgreicher Build, Zoomprüfungen und Deployment wurden nicht erneut ausgeführt. Die vollständige öffentliche Schlussprüfung bestand anschließend. Keine Ersatzschrift, vergrößerten Grenzen oder übersprungenen Pflichtprüfungen. Diagnoseinstrumentierung und Diagnoseworkflows sind nicht Teil des Produkts.

## Praktische Grenzen und Folgeumfang

Die externe KI bedient der Anwender selbst. Keine API-Anbindung oder automatische KI-Übertragung; Ollama/PR #40 bleibt pausiert. STROMSCRIPT prüft Datenform und Zielbezüge, nicht die inhaltliche Qualität oder Vollständigkeit einer KI-Antwort. Umfangsvorgaben sind Wünsche. Bewusst aktivierte Projektsynchronisierung speichert Beratung als Teil des Projekts.

Private Konten, echte Google-Gerätesynchronisierung und physische iPad-/Safari-Geräte sind mit den synthetischen Browserprüfungen nicht persönlich abgenommen. Gestalterische Abnahme durch den Hauptanwender bleibt möglich.

**Autorenhinweise durch Ziehen aus der rechten Seitenleiste ins Skript sind das eigenständige Folgepaket I33 und wurden hier nicht implementiert.** Weitere Szenenanalysen oder Modellanbindungen bleiben Folgeumfang.

Für ein wartendes PWA-Update zuerst speichern, alle STROMSCRIPT-Tabs und -Appfenster schließen und anschließend neu öffnen; Browserdaten nicht löschen.
