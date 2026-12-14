# STROMSCRIPT 0.5 DEV

Der Stand ergänzt optionalen Google-Drive-Abgleich für vollständige Projekte und die kompaktere gemeinsame Schreibumgebung. Die Veröffentlichungsprüfung läuft; Web-/Windows-Laufnummern und endgültige Paketdaten werden nach erfolgreicher öffentlicher und visueller Prüfung ergänzt.

## Implementiert

- Web-Anmeldung über Google Identity Services; Windows über Systembrowser, PKCE und Loopback. Nur `drive.file`. Web-Tokens ausschließlich im Arbeitsspeicher, Windows-Zugangsdaten benutzergebunden per DPAPI. Keine privaten Daten im Repository.
- Speicherortwahl bei Ersteinrichtung (automatisch, vorhandener Ordner, STROMSCRIPT-Unterordner), offizieller Google Picker mit `drive.file`, geräteübergreifender Standardort und feste bestehende Projektordner. Die fremde Ordnerauswahl benötigt noch die aktivierte Picker API und einen eingeschränkten Browser-Schlüssel; dieser kann im Dialog hinterlegt werden. [Einrichtung](GOOGLE_DRIVE_05.md).
- App-eigene Dokumentliste und Ordnerwiederverwendung, bewusste Übernahme lokaler Projekte, Öffnen, Umbenennen, Archivierung, Historie und Wiederherstellung. Unveränderliche Revisionen, dauerhafte Uploadwarteschlange, Rücklesebestätigung, Offline-Wiederholung und Konflikte ohne automatische Überschreibung. [Protokoll](GOOGLE_DRIVE_05.md).
- Eine gemeinsame gruppierte Werkzeugleiste mit Skriptzoom oben, rechts Selawik Bold und 40-Pixel-Originalmarke. Keine durchgehende untere Statusleiste. Kompakte konfigurierbare Navigatoranzeige und sichtbare Fehler auch bei verborgenem Navigator.
- Navigator ohne maximale Breite, beide Arbeitsbereiche vollständig schließbar und wieder aufziehbar. Lange Überschriften umbrechen. Getrennte gespeicherte UI-/Skript-Skalierung, Absatzausrichtung mit Undo/Redo und PDF, kompakter Skalierungsdialog.
- Der native Szenenbericht zählt den tatsächlichen letzten Szenenabsatz und hält seine Spalten lesbar; lange Inhalte bleiben über Tooltips und vollständige Exporte verfügbar.
- Native äußere Scrollleisten und sichtbare Seitenzwischenräume ohne Änderung der Druckgeometrie. KADAITCHA ohne Pflichtinstallation der Bohemian Typewriter; eingebettete Courier Prime, Szenenüberschriften 14 pt. Erste linke Take-Nummern nach Web-Seitenumbrüchen korrekt verankert.

## Bereits geprüfter lokaler Stand

62 Chromium-Prüfungen und 41 Qt-Prüfungen bestanden. Einschließlich vollständiger Projektdaten, Neustart nach verlorener Uploadantwort, Konfliktfällen, 800 Take-Paaren in beiden PDF-Profilen, gerenderten ersten Take-Nummern auf vielen Seiten, Vergleich sämtlicher nativer Absatzpositionen gegen A4-Druck und Erhaltung des bisherigen Schreib-/Titelblatt-/Casting-Workflows. [Prüfverfahren](TESTING.md) · [Layoutmaße und Grenzen](LAYOUT_05.md).

## Persönliche Abnahme

Die Tests simulieren Google-Dienste. Eine reale private Google-Anmeldung und ein tatsächlicher Gerätewechsel mit dem privaten Konto wurden nicht ausgeführt und werden nicht als erfolgreich behauptet. Dafür ist die persönliche End-to-End-Abnahme vorgesehen. Private Originalskripte und originales Fade-In-PDF bleiben für den abschließenden metrischen Vergleich maßgeblich; keine privaten Inhalte sind Testbildern oder Artefakten beigefügt. Physische Drucker und ein vollständiger Windows-Monitor-DPI-Wechsel mit Ab-/Anmeldung bleiben separate Hardwareprüfungen.

[Web](https://larseickstaedt.de/Stromscript/) · [Windows-x64-Download nach Veröffentlichung](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.5-DEV/STROMSCRIPT-v0.5-DEV-Windows-x64.zip)

Nach Veröffentlichung Entwicklungsstopp zur persönlichen Abnahme. Frühere Releases bleiben erhalten.
