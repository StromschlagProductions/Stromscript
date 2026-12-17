# Gemeinsame Browserdarstellung · Integration und Lieferung

Arbeitsstand: Umsetzung läuft auf `integration/browser-display-current`. Basis `56cadbc65f53a4fb54d39c06a7f71683540a6dc7` / `release/story-room-menu`. Aktueller Auftrag und Katalog von main `0404f6d` übernommen. Dieser Startstand ist das gemeinsame PR-Ziel für die separat beauftragten Arbeiten A (Import/Rollen/PDF) und B (Zoomanker/Phasentitel); keine zusätzliche parallele Fachimplementierung hier.

## Erhaltungsliste aus tatsächlichem Programmdiff

- Gegenüber #23 / `3fbf9db`: nur Menü-/Drive-/Export-Anschlüsse in `drive-workspace.ts`, `file-menu.ts`, `file-workflow.ts` sowie Papierstart in `page-presentation.ts`, `pagination.ts`, `style.css` ergänzt. Story Room, Figuren-/Zeitanalyse und Spielzeitvergleich bytegleich übernommen.
- #25 / Menüprogramm `3a938c6` mit B19-Untermenüs und Befehls-IDs vollständig in `56cadbc` enthalten.
- #24 / `3b27572`: die 14 Produktzeilen zum weißen Papierstart bereits in der Basis enthalten; nicht nochmals anwenden.
- Datei-/Drive-/Exportmodule und Desktop-Datei-/OAuth-Dienste bleiben erhalten. Nur der zusätzliche GDI-Zeichenweg wird entfernt; historische Qt-Quellen und Berichte bleiben erhalten.
- Keine Verschlechterung von Fontdateien, 12 pt, Dokument- oder PDF-Geometrie, Schreibgrenzen oder Standard-Spielzeitmodell beauftragt.

Endgültige Quellen A/B, Messwerte, Windows-Download und Webkennung werden nach gemeinsamer Qualifikation ergänzt. B08-Nutzerbefund gilt ohne reproduzierbaren technischen Nachweis nicht als garantiert behoben.
