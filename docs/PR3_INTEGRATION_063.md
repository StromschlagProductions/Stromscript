# Prüfung und Integration von PR #3

Prüfgrundlage: [PR #3](https://github.com/StromschlagProductions/Stromscript/pull/3), Branch `ci/pr-checks-performance`, Kopf `e7981e4ebb181b0a3efd99de844c1db481ade5c5`. Gegenüber dem gemeinsamen Vorfahren betreffen alle acht geänderten Dateien ausschließlich Workflow, Grenzwertauswertung, Ergebniszusammenfassungen, Dokumentation und Messoptionen. Der laufende Anwendungscode einschließlich Speicher-Worker wurde erhalten. Der einzige Merge-Konflikt lag in der bereits teilweise übernommenen `budget.mjs`; die aktuelle native Fallbenennung des PRs wurde bewahrt.

Die Integration verwendet eine gemeinsame Grenzwertdefinition für PR und Release. Die numerischen Werte sind gegenüber PR #3 unverändert. Messung und Bewertung sind getrennt. Unvollständige Daten, fehlende exakte Undo-/Cursorbestätigung und falsches Messprotokoll können keine bestandene Auswertung ergeben. Der reine PR-Betrieb bleibt ohne Deployment und echte Secrets. [Umfang und Unterschiede der Prüfungen](TESTING.md).

Claudes alter Undo-Befund beweist allein keinen Textverlust: Die feste Vier-Schritt-Grenze scheitert auch bei korrekten, zeitlich getrennten Eingabegruppen. Die neue Tastaturprüfung reproduziert das mit650ms Abstand und kontrolliert jeden Zustand gegen exakte Dokumentpräfixe samt Markierungen und IDs. Das Messraster verlangt zusätzlich einen strikt rückläufigen Pfad durch seine aufgezeichneten Dokumentzustände und den exakten ursprünglichen Cursor. Es wird kein unerwarteter Dokumentzustand durch weitere großzügige Versuche übergangen.

## Geschlossener Nachweis-PR #4

[PR #4](https://github.com/StromschlagProductions/Stromscript/pull/4) ist geschlossen, nicht zusammengeführt. Geprüfter Kopf `2cd7da23ecb0293cf9eb36f15bcc2b1a1feb6ab2`. Gegenüber PR #3 enthält er netto ausschließlich drei absichtliche Prüfabweichungen: einen fehlschlagenden Qt-Test, einen fehlschlagenden Browsertest und das Entfernen von `will-change: transform`, um den bekannten Leistungsrückschritt auszulösen. Die vier exklusiven Commits sind ausdrücklich Nachweis-/Abgleichcommits; keine eigenständige Produktfunktion geht verloren.

Der [Nachweislauf49558141517](https://github.com/StromschlagProductions/Stromscript/actions/runs/49558141517) hat alle drei Jobs erwartungsgemäß rot gemacht; die Artefakte `PR-Web-Diagnose`, `PR-Web-Schreiblatenz` und `PR-Windows-Diagnose` sind vorhanden. Der vorherige [Lauf49557833619](https://github.com/StromschlagProductions/Stromscript/actions/runs/49557833619) zu `090cd0e` wurde beim Folgepush abgebrochen. Die absichtlichen Defekte werden nicht integriert. Die Branchlöschung erfolgt nach Prüfung und Übernahme der enthaltenen nützlichen PR-#3-Abstammung.

Fountain-PR #2 (`7418c6b`) bleibt offen und getrennt. GEORGE/STEVEN sind nicht Bestandteil dieser Integration.

Abschließender Merge-Commit, frische Prüfläufe und Branchlöschung werden nach Ausführung ergänzt. Frühere bestandene Läufe sind kein Abschlussnachweis für den zusammengeführten Stand.
