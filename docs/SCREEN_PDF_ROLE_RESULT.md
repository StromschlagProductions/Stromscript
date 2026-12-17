# Bildschirm und PDF – Fortsetzungsrollen

Auf PR #27 (a2e9e27) aufbauende Korrektur. Das Startprotokoll und die ausführliche GDI-Fehlerdiagnose stammen aus PR #27. Der eigene Produktcode korrigiert die Fortsetzungsrollen.

## Änderung

Fortsetzungsrollen verwenden dieselben Profil-Einrückungen und dieselbe originale Courier Prime Bold 12 pt wie reguläre Rollen. Die letzte Zeile steht mit regulärem 12-pt-Zeilenabstand vor dem fortgesetzten Dialog. Lange Namen können oberhalb des Dialogs umbrechen. Bildschirm und PDF lesen diese Werte aus derselben Funktion. Take-Identität und Skripttext werden nicht geändert.

## Nachweis und Grenzen

Lokaler TypeScript-/Produktionsbuild erfolgreich. Lokale Browserausführung scheiterte vor Anwendungsausführung am fehlenden Chromium-Programm. Der Playwright-Download liefert 403. Diese Infrastrukturfehler sind keine bestandenen Anwendungstests.

Der eigene Workflow prüft beide Browser sowie die tatsächlich gebaute und vollständig entpackte portable Windows-Anwendung. Er übernimmt die Start-/Fehler-/Schreibprüfungen aus PR #27 und ergänzt echte PDF-Font-/Größen-/Positionsprüfungen bei 125 und 150 Prozent in allen drei Profilen, mit kurzen und mehrzeiligen Rollennamen. Roh-PDFs und Screenshots werden als Prüfartefakte abgelegt.

Der private Screenshot des Anwenders bleibt außerhalb des Repositorys. Es liegt hier keine exportierte Fade-In-Referenz-PDF vor. Der neue Test belegt nach erfolgreichem Lauf die korrigierte Fortsetzungsformatierung und die Bildschirm-/PDF-Geometrie. Er ist keine Abnahme vollständiger Fade-In-Übereinstimmung oder des konkreten Anwenderrechners. Öffentliche Webdarstellung und Druckerhardware sind hier nicht qualifiziert.
