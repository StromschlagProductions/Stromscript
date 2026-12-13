# Gemeinsame Entwicklung

## Bestandsaufnahme und Zusammenführung

Vor 0.3 enthielt main Desktop 0.2 bei 19032e5 und dev/web-0.1 Web 0.2 bei d9d548a. Gemeinsamer Vorfahr war 675937d. Der Web-Branch ergänzte ausschließlich web/ und seinen Workflow. Die Desktopentwicklung hatte ihre Quellen und Dokumente separat fortgeführt.

Beide Branches wurden per Git gelesen. Es gab keine offenen Pull Requests und keine laufenden Builds. Lokale Dateien waren unverändert. Unveröffentlichte Arbeit anderer Sitzungen lässt sich damit nicht feststellen. Vor dem Push werden die Remote-Spitzen erneut verglichen. Keine Branches werden gelöscht oder erzwungen überschrieben.

Merge f28bb88 führt die vollständige Web-Historie in die bestehende Desktop-Historie ein. Der bisherige Web-Branch und alle Vorabversionen bleiben erhalten. Der Standard- und Entwicklungsbranch ist main. Eine neue Aufgabe kann beide Implementierungen ändern.

## Projektstruktur

- src/ und tests/ bleiben die Qt-Implementierung.
- web/src/ und web/tests/ bleiben die Browser-Implementierung.
- shared/studio.json enthält gemeinsame UI-, Profil- und Tastaturwerte. shared/icons/ enthält dieselben Symbole für Qt und Web.
- shared/fixtures/timeline-v1.json prüft das gemeinsame Spielzeitmodell.
- shared/fixtures/studio-v1.json ist das identische synthetische Dokument für beide Ansichten.
- docs/ ist die maßgebliche Produktdokumentation. Alte Web-Vertragsdateien verweisen darauf.
- Beide GitHub-Workflows laufen auf main. Ein Seiten-Deployment verändert nur das bestehende STROMSCRIPT-Pages-Projekt.

## Gemeinsame Arbeit

Vor Änderungen Branches, Pull Requests und lokale Anpassungen prüfen. Gemeinsame Verträge zuerst definieren, anschließend beide Implementierungen und passende Tests ändern. Bei Layoutänderungen echte Ansichten vergleichen. Veröffentlichungen erfordern erfolgreiche Builds, Tests und Downloadprüfung. Keine endgültige Designfreigabe aus einem technischen Test ableiten.

## Erhaltener Web-Stand

Das annotierte Tag archive/web-0.2 bewahrt d9d548a als benannte Referenz vor der Zusammenführung. dev/web-0.1 wird anschließend ohne erzwungenen Push auf den gemeinsamen Stand nachgeführt. Sein Name bleibt für bestehende Verweise erhalten, die Entwicklung und Veröffentlichung erfolgt auf main. Der nachgeführte Branch enthält dieselben gemeinsamen Arbeitsregeln und triggert keine unabhängige Web-Veröffentlichung mehr.
