# Ergebnis · GEORGE und STEVEN 0.1

Historischer Kernbericht. Neuer lokaler Testzugang: [Windows-Testbericht](WINDOWS_TEST_REPORT.md).

Eigenständiges Modul auf `feature/creative-intelligence`, ausgehend von STROMSCRIPT
`bb1eaaaab676a8ad48c683c08f12856fed6aca9c`. Der abschließende Commit wird im Aufgabenbericht
verlinkt; lokal `git log -1 --format=%H` ausführen. Sämtliche Änderungen liegen unter
`modules/creative-intelligence/`. Kein Merge, Release, Deployment oder Workflowumbau.

## Implementierter Stand

- Separater Python-Kern und CLI, freier Text ohne JSON-Vorbereitung sowie JSON-Prozesszugang.
- GEORGE-Aufgaben für Ideen/Treatments, Zusammenfassung, Kontinuität/Motivation/Wissen/Zeit,
  Vorbereitung/Wendungen/Auflösung, nächste Möglichkeiten und Dialogprüfung.
- STEVEN-Aufgabe für hörbare Handlung/Raum, unhörbare Beschreibungen und akustische Alternativen.
- Freiwillige Dramaturgieorientierung; keine Modellauswahlpflicht und keine Minutenwarnungen.
- Lokaler Ollama-Transport aus STORYFORGE, konfigurierbares installiertes Modell, Abbruch,
  Timeout, Offline-/HTTP-/Antwortfehler; keine Downloads oder automatischen Modellstarts.
- Strenge Antwortstruktur, überprüfte Quellenzitate, maximal drei getrennte Wege,
  Unsicherheit, keine automatische Skript-/Kanonänderung, Skriptfeld nur nach Freigabe.
- Optionales SQLite-Gedächtnis mit getrennten bestätigten Angaben, Interpretationen und
  Vorschlägen; Autorfreigabe, Revisionshistorie, Neustart und isolierte Varianten.
- Lesender STROMSCRIPT-Adapter und dokumentierte Web-/Qt-/Laufzeitgrenzen.
- Zwei ausschließlich synthetische deutsche Beispielanfragen, inklusive individueller
  Figurenstimme und einer rein visuellen Warninformation.

## Technische Prüfung

`python -m unittest discover -s tests -v`: 18 Tests bestanden unter Linux/Python.
Abgedeckt: sämtliche Aufgaben und freiwillige Modelle, Kontextmanifest, Quellen- und
Kartenumfang, ungekürzte Kontextgrenzen, ungültige Antworten/Zitate, Skriptfreigabe,
getrennte Optionen, fehlgeschlagene und späte Abbrüche, CLI-Fehler ohne Textleck,
lesender Adapter, ausdrückliche Autorenfreigabe, Neustart, Varianten-/Projektisolation,
veraltete und erneut übernommene Vorschläge. Lokale HTTP-Simulation prüft Chat-Payload,
Abschluss, fehlerhaftes JSON, leere/Thinking-/abgeschnittene Antworten, HTTP-Fehler,
Zeitüberschreitung und Abbruch während eines laufenden Aufrufs sowie externe Adressen.
CLI mit freiem Text und der STEVEN-Beispieldatei zusätzlich tatsächlich ausgeführt;
Ausgaben gelesen und als reine Typprüfung/Arbeitsfragen bestätigt.

Qt-, Editor-, Drive- und Playwright-Suiten nicht ausgeführt: keine Änderungen an diesen
Implementierungen oder Verträgen. Keine visuelle Oberfläche geändert. Windows-Start,
Paketinstallation und Browserintegration sind nicht geprüft. Das Modul läuft direkt
aus dem Ordner ohne zusätzliche Abhängigkeiten.

## Kreative Qualität und offene Punkte

Kein echtes Ollama-Modell getestet; in dieser Umgebung ist kein Ollama-Programm
verfügbar. HTTP-Simulationen und FakeProvider sind ausschließlich technische Belege.
Keine kreative Qualitätsfreigabe, kein Vergleich mit normalem Chat, kein Hörtest und
keine Garantie korrekter Motivations-/Wissens-/Kontinuitätsschlüsse.

Nächste gemeinsame Prüfung: zwei bis drei tatsächlich vorhandene lokale Modelle mit
denselben synthetischen Beispielen vergleichen. Modell/Version, Timeout und Dauer
festhalten. Getrennt beurteilen: Quellenrichtigkeit, konkrete Nutzbarkeit, Erhaltung
von Dialekt/Stimme, Unterschiedlichkeit der Wege und akustisches Erzählpotenzial.
Autorenurteil getrennt von technischen Erfolgen dokumentieren, keine Gesamtnote als
objektive Kreativitätsbewertung. Auch flüssige Antworten können falsch sein.

Der Kern stellt Anweisungen/Verträge für semantische Aufgaben bereit, keine vollständige
Narrative Engine. Auswahl/Projektgrenzen setzt der aufrufende Host; Änderungen nach
einem Snapshot muss er anhand der Revision erkennen. Freie Antworttexte brauchen
redaktionelle Prüfung. Web-Begleitanwendung, Qt-Oberfläche, bestätigte Laufzeitannotation
und Migration bestehender STORYFORGE-Projekte sind spätere Integrationsarbeit.

Alte Umgebung: keine Veränderung oder Löschung. Eine zusätzliche Sicherung konnte
über die hier verfügbaren Werkzeuge nicht erstellt oder bestätigt werden; ihr Workspace
ist dieser Aufgabe nicht zugänglich. Die unveränderte alte Aufgabe sollte für spätere
Wiederherstellung erhalten bleiben. Das ist keine bestätigte Datensicherung.

Nach Bereitstellung des Branches gilt Entwicklungsstopp zur gemeinsamen Prüfung.
