# Entwicklungsbericht · isolierte Spielzeitberechnung

## Ergebnis und Umfang

Branch `feature/runtime-analysis`, eigener Worktree; Ausgangscommit `135ad41416cdd053f1c572317ae7083fdc3108ab` (0.4.4 DEV). Der verfügbare Hauptbranch wurde nur gelesen. Keine lokale Hauptentwicklungs-Arbeitskopie war in dieser Umgebung vorhanden; ein eigener Bare-Klon mit separatem Git-Worktree wurde angelegt. Kein Merge, keine Veröffentlichung der Anwendung und kein Release.

Die Berechnungsgrundlage unter [shared/runtime-analysis](../shared/runtime-analysis/README.md) ist funktionsfähig und separat ausführbar. Reiner ES-Modul-Kern mit TypeScript-Schnittstelle, lokale JSON-CLI, synthetisches Skript, automatisierte Tests und getrennte Referenzauswertung. Keine externen Laufzeitpakete. Änderungen beschränken sich auf dieses neue Modul, diesen Bericht und einen ausschließlich testenden Workflow.

## Untersuchte gemeinsame Struktur

Berücksichtigt: `AGENTS.md`, `docs/EDITOR_BEHAVIOR.md`, `docs/FILE_FORMAT.md`, `docs/SHARED_CONTRACTS.md`, `docs/LIVE_TIMELINE.md`, `docs/TESTING.md`, `src/document.h`, `src/production.cpp`, `web/src/model.ts`, `web/src/production.ts`, bestehende Workflows/Fixtures. Remote-Branches und offene Pull Requests wurden geprüft; am Beginn war der gewünschte Featurebranch nicht vorhanden, die PR-Suche lieferte keine offenen Einträge. Die parallel arbeitende 0.5-Instanz wurde nicht verändert oder auf diesen Stand zurückgesetzt.

Dokumentversionen 1/2, stabile Typen 0–10, UUIDs, Run-Tripel/-Vierer, U+2028 und sofortige Take-Erkennung ab nichtleerer Rolle sind die Grundlage. Die bestehende Anzeige verwendet eine feste Wort-/Satzzeichenbaseline und addiert Rollen-/Szenenwechsel, aber keine eigenständigen akustischen Passagen. Ihr Modellvertrag bleibt unverändert. Verwaiste Dialoge werden im neuen Modul gezählt und ausdrücklich diagnostiziert.

## Geliefert

| Anforderung | Umsetzung |
| --- | --- |
| Wörter und Sprechdauer | Unicode-Wörter, Interpunktion, globale/Rollen-/Blockrate |
| Unterschiedliches Tempo | langsam/normal/schnell, konfigurierbare Faktoren |
| Spielanweisungen/Pausen | Begrenzte explizite Grammatik, Inline-Pausen in Reihenfolge, offene Ereignisse für Unbekanntes |
| Dialog, Atmo, SFX, Musik, Handlung | Getrennte Ereignisklassen und Spuren |
| Überlagerungen | Sequenzcursor, explizite Anchors, Szenenbetten, längstes Ereignisende statt einfacher Addition |
| Eigenständige Passagen | Solo-/Dauermarker, Annotationen; reine Klang-Szenen mit offener Dauer statt null |
| Takes/Szenen/Gesamt | Stabile Quell-IDs, Wort-/Sprech-/Aufführungszeit, globale Start-/Endspannen |
| Unsicherheit | Modellbereiche, offene Obergrenze null, Diagnose-/Abdeckungsdaten |
| Timeline-Grundlage | Versioniertes normalisiertes Ereignismodell, getrennte Spuren, Beziehungen/Offsets |
| Kalibrierung | Vollständige Parameter, privates Referenzschema, Versionsabgleich, MAE/Bias/MAPE, Trennung nach Produktion |

Die tatsächlichen Laufzeiten von GARWINDEL und CALVARIA sind nur im Kalibrierungskonzept als ungefähre Kontextwerte genannt. Sie wurden weder gefittet noch als Genauigkeitsbeleg verwendet. Keine privaten Originalskripte, Aufnahmen oder Personendaten hinzugefügt.

## Verifikation

- 32 automatische Fälle mit `npm test --prefix shared/runtime-analysis` unter Node.js 24.22.3/Linux bestanden. Enthalten: synthetischer Rechenvektor (49,5 Sekunden, neun Wörter), Unicode/Run-Grenzen, Tempo, explizite/offene Pausen, Overlay-Enden, eigenständige Klang-Szenen, gemessene Overrides, Takes, Szenen, veraltete Referenzen, unzulässige Anchors, Überlauf, unveränderte Eingaben und 5.000 synthetische Takes.
- Lokale CLI mit gültiger Anfrage und beschädigter Eingabe geprüft; Fehlerausgabe enthält keine Eingabetexte.
- TypeScript 5.9.3: Deklarationen und ein separater typisierter API-Verbraucher unter `--strict`, `--noEmit`, `--module nodenext` geprüft.
- Eigener Workflow `runtime-analysis.yml`: Node 22/24 auf Linux und Windows; ausschließlich Tests, keine Deployment-/Release-Berechtigung. Bestehende Anwendungsworkflows laufen bei Push weiterhin nur auf main.
- Ein zusätzlicher Browser-Testvektor steht in `shared/runtime-analysis/test/browser-smoke.html`. Die lokalen Headless-Chromium-Versuche lieferten in dieser Cloud innerhalb des Timeouts keinen DOM-Abschluss; Browserausführung ist daher hier **nicht verifiziert**. Kein Erfolg daraus abgeleitet. Spätere Ausführung über einen lokalen Testserver oder einen isolierten Chromium-Profilordner möglich; `body[data-result="passed"]` ist das Erfolgskriterium.
- Bestehende Qt-/Playwright-Anwendungssuiten und Windows-Paketierung lokal nicht ausgeführt: keine Anwendungsintegration, UI-/Speicher- oder Buildänderung. Native Windows-/Qt-Einbindung bleibt ein dokumentierter Folgeschritt.

## Grenzen und Übergabe

Keine allgemeine Regie-NLP, keine szenenübergreifenden Überblendungen, keine Interpretation konkreter Audiodateien und kein automatisches Parametertraining. Platzierung ohne Annotation ist eine sichtbare Annahme. Spannen sind keine empirischen Konfidenzintervalle; Take-Grenzen können bei mehreren Ereignissen konservativ breit ausfallen. Siehe [Modell](../shared/runtime-analysis/MODEL.md) und [API](../shared/runtime-analysis/API.md).

[Kalibrierung](../shared/runtime-analysis/CALIBRATION.md) beschreibt Erhebung, Fassungstreue, Trainings-/Validierungs-/Testtrennung und kontrollierte Parameterschritte. [Integrationsanleitung](../shared/runtime-analysis/INTEGRATION.md) beschreibt Web-Import/Worker, lokalen Windows-/Qt-Prozessadapter und den späteren Abgleich mit 0.5. Ein unveränderter Qt-Build führt den ES-Kern noch nicht aus; eine lokale Node-Laufzeit oder ein vertragsgleicher Port ist bei der späteren Integration explizit zu entscheiden.

Der Entwicklungsbranch ist für die Hauptentwicklung bestimmt. Zusammenführung und jede öffentliche Bereitstellung bleiben dort. Nach Bereitstellung dieses Branches endet diese Entwicklung.
