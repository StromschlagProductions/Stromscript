# I19 – erste benutzbare gemeinsame Werkstattleiste

Eigener Folgebranch `feature/workshop-sidebar`, Basis PR #10 / 1a75266 (Programm 5f4550f). Aktuelles main beim Start 8fc794e: reine BACKLOG-Fortschreibung zu B15/B16, keine Übernahme fremder Programmänderungen. Arbeitsbudget 60 Minuten ab 14:53 UTC, kein Merge/Release oder öffentliche Webänderung.

## Tatsächlich implementiert

Schmale linke Projektnavigation mit echtem aktivem Projektnamen, fünf einheitlichen beschrifteten Zeilen, neutralgrauer Auswahl und sparsamen grünen Akzenten. Rechts bleibt der Szenennavigator. Vollständig einklappbar; Schalter vor den Dokumenttabs bleibt sichtbar. Zustand und Bereichsauswahl werden ausschließlich pro Gerät gespeichert. Auf großen Fenstern zunächst offen, bei kleinen Fenstern zunächst geschlossen; bewusst gespeicherte Präferenz geht vor. Unter 1051 Pixeln reversible Überlagerung; Escape oder „Zurück zum Schreiben“ klappen sie ein, damit der Editor sichtbar ist. Keine neue Papier-/Schrift-/Zoomregel.

- Rollen/Besetzung: vorhandene Rollen mit Alias, Takezahl und offen/besetzt-Übersicht; sichere Rollenverwaltung direkt öffnen.
- Casting/Bewerber: vorhandene Bewerbungszahlen und Besetzung; vorhandene Casting-Verwaltung direkt im richtigen Register.
- Sprecherkoordination: vorhandene Sprecherzuordnung und Einreichungsübersicht; bestehende Status-/Notiz-/Termin-/Retake-Verwaltung öffnen.
- Castingtexte: ehrlich als noch nicht vorhandener Generator gekennzeichnet. Die bestehende Verwaltung der Rollenbeschreibungen bleibt erreichbar.
- Sprecherunterlagen/Berichte: bestehende Sprecher-/Rollen-PDFs und Berichtsausgaben (CSV/Kopieren/PDF) direkt über vorhandene Ausgabeparameter erreichbar.

Übersichten zeigen maximal 20 Rollen, nennen bei größerem Umfang die Begrenzung und bieten die vollständige Verwaltung. Komplexe Bearbeitung bleibt dort. Kein paralleles Datenmodell, kein neuer Exportgenerator. Der bestehende Dokumentindex gewinnt Rollen-Zählwerte in seinem ohnehin bestehenden Absatzdurchlauf; Bereichswechsel verwenden die bereits vorhandene Projektion. Autoritativer Dokumentzustand, Dateiformat und Speicherlogik bleiben erhalten. Abgetrennte alte Aktionsknöpfe werden geprüft; Verwaltungsdialoge nutzen die bestehende Projekt-/Lebensdauerbindung, Ausgaben ihre bisherigen festen Snapshots.

## Prüfungen und erste Aufnahmen

Frühe echte Aufnahmen mit synthetischem Studio-Skript: ausgeklappt, eingeklappt, vorhandene Rollenverwaltung. Die erste Aufnahme deckte eine geerbte globale Menü-Höhe auf; diese ist für die linke Navigation explizit aufgehoben. Keine Mockup-Oberfläche.

Gezielt: Klappen/kleine Fenster, Gerätepräferenz, Projektwechsel/Rollen/Bewerber, veraltete Aktionen/Formulare, Rückkehr zur Eingabe, unveränderter Text/Cursor/Scroll/Undo, keine root.forEach/getJSON-Aufrufe bei reiner Bereichsauswahl. Bestehende Kontrollen für Zoom, dunkles Gehäuse, Skriptpixel, Druck und B13 bleiben im Prüfplan. Schreibbudgets bei 125/150 % werden unverändert geprüft; Windows-Vergleichsbuild und CI-Nachweise folgen mit festem Quellstand.

## Ausdrücklich offen

Persönliche Gestaltungssicht. Castingtextgenerator, weiteres direktes Bearbeiten in der Leiste und I20-Cover sind nicht gebaut. B14/B15/B16 und die Schriftvergleichsanforderung bleiben offen. Bestehende Exportnamen und Dateibegleiter werden durch I19 nicht korrigiert. Keine Aussage über die persönliche B08-Abnahme oder reale Google-Anmeldung aus synthetischen Tests. Weiterer Ausbau erst gezielt festlegen; das Zeitbudget wird nicht durch neue Funktionen erweitert.
