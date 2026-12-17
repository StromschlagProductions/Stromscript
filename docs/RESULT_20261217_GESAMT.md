# Gemeinsame Browserdarstellung · Integration und Lieferung

Arbeitsstand: Umsetzung läuft auf `integration/browser-display-current`. Basis `56cadbc65f53a4fb54d39c06a7f71683540a6dc7` / `release/story-room-menu`. Aktueller Auftrag und Katalog von main `0404f6d` übernommen. Dieser Startstand ist das gemeinsame PR-Ziel für die separat beauftragten Arbeiten A (Import/Rollen/PDF) und B (Zoomanker/Phasentitel); keine zusätzliche parallele Fachimplementierung hier.

## Erhaltungsliste aus tatsächlichem Programmdiff

- Gegenüber #23 / `3fbf9db`: nur Menü-/Drive-/Export-Anschlüsse in `drive-workspace.ts`, `file-menu.ts`, `file-workflow.ts` sowie Papierstart in `page-presentation.ts`, `pagination.ts`, `style.css` ergänzt. Story Room, Figuren-/Zeitanalyse und Spielzeitvergleich bytegleich übernommen.
- #25 / Menüprogramm `3a938c6` mit B19-Untermenüs und Befehls-IDs vollständig in `56cadbc` enthalten.
- #24 / `3b27572`: die 14 Produktzeilen zum weißen Papierstart bereits in der Basis enthalten; nicht nochmals anwenden.
- Datei-/Drive-/Exportmodule und Desktop-Datei-/OAuth-Dienste bleiben erhalten. Nur der zusätzliche GDI-Zeichenweg wird entfernt; historische Qt-Quellen und Berichte bleiben erhalten.
- Keine Verschlechterung von Fontdateien, 12 pt, Dokument- oder PDF-Geometrie, Schreibgrenzen oder Standard-Spielzeitmodell beauftragt.

Endgültige Quellen A/B, Messwerte, Windows-Download und Webkennung werden nach gemeinsamer Qualifikation ergänzt. B08-Nutzerbefund gilt ohne reproduzierbaren technischen Nachweis nicht als garantiert behoben.

## Eigener Implementierungsabschnitt (noch keine Auslieferungsfreigabe)

- Separaten GDI-Start, transparente Textebene, Eingabesicherung, SharedBuffer-
  und Zeichenbefehle entfernt. Ehemalige Implementierung samt ausschließlich
  dienstbezogenen Tests unter `ci/b17/archive` dokumentiert. Gemeinsame Eingabe-,
  PDF-, Schrift-, Speicher- und Belastungsprüfungen bleiben aktiv.
- Originale vier Courier-Prime-Dateien werden einmal vor Wiederherstellung des
  bearbeitbaren Dokuments geladen. Fehlende Originalschrift sperrt die Aktivierung
  mit verständlicher Meldung. Keine Fontgrößen-/Formänderung.
- Web/WebView2 benutzen denselben Papierstil; native `will-change:auto`-Sonderregel
  entfällt. Beschleunigung bleibt erhalten; Leistung wird neu gemessen.
- PDF-Ressourcen bleiben unabhängig erhalten. Der begrenzte Windowsbefehl
  `native_output_font` liest ausschließlich acht Arial-/Times-Originalvarianten
  für vorhandene Titelblätter; kein Zeichendienst und keine beliebigen Pfade.
- Fenstertitel/Produktname STROMSCRIPT, ursprüngliche Speicherkennung unverändert.
  Das bereits freigegebene helle Markenicon aus `assets/stromscript.ico/png` ersetzt
  die auf dunkler Taskleiste kaum sichtbare transparente dunkle Variante.
- Lokal fünf gezielte Chromium-Fälle bestanden: tatsächlicher Erststart/
  Cache-aus-Neuladen vor Tabwechsel, zwei Profilgeometrien, fehlende Originalfonts,
  gemeinsame Darstellung bei 125/150. Engste unabhängige PDF-Platzierungsabweichung
  in diesen Profilen maximal 0,086 pt; Originalschrift-Hash bestätigt.
- Vorläufiger Windowsworkflow baut und prüft auf eigenem Branch mit synthetischer
  Pickerkonfiguration; dies ist keine veröffentlichungsfähige Produktionskonfiguration.
  Abschließende Produktionsbereitstellung erfolgt über den vorhandenen geschützten
  Branch `feature/web-workplace-publication` und dessen reguläre Konfiguration.
