# 0.7.3 DEV · Fade-In-Import: Aussehen, Handlungsfarbe, CAST-Zeilen und Hinweise – Lieferbericht

Kennung I46 (Folge zu B41) · ausschließlich Web/PWA · Freigabe des Anwenders vom 24.12.2026 zu vier benannten Änderungen.

- Öffentliche App: <https://larseickstaedt.de/Stromscript/>
- Sichtbare Version: **0.7.3 DEV**
- Programmcommit: `d393697bb2dff9b86ed7d0deba337ee2cfaa9161` ([PR #73](https://github.com/StromschlagProductions/Stromscript/pull/73))
- Veröffentlichungslauf: [51604729547](https://github.com/StromschlagProductions/Stromscript/actions/runs/51604729547), einschließlich öffentlicher Nachprüfung erfolgreich am 24.12.2026

## Geliefert

1. **Aussehen einzelner Zeilen.** Ausrichtung, Abstand, Einzug, eigene Farbe und Seitenumbruch von Text ohne Format kommen aus den wirksamen Fade-In-Stilen und gelten in Editor und PDF gleich. Haben alle Szenen einen Seitenumbruch, setzt der Import die vorhandene Projekteinstellung.
2. **Farbe der Handlung.** Text ohne Format und Leerzeilen zählen nicht mehr mit, wenn die einheitliche Farbe eines Formats bestimmt wird.
3. **Eigene CAST-Zeilen** direkt unter einer Szenenüberschrift erscheinen nicht zusätzlich. Sie bleiben in der Importquelle; dort genannte Figuren ohne Dialog in der Szene nennt das Hinweisfenster.
4. **„Hinweise zum Import“** ersetzt die Browser-Meldung, nennt Textstellen und schweigt bei Leerzeilen und Schwarz. Beim Öffnen gespeicherter Projekte erscheint nichts erneut.

Dazu: Unter Ansicht → Seitenumbrüche lässt sich der Umbruch vor dem Absatz an der Schreibmarke schalten, sonst wäre ein importierter Umbruch nicht entfernbar.

## Nachweise

- Neue synthetische Prüfungen `web/tests/import073.spec.ts` (Editor, PDF-Koordinaten, Rückgängig, Wiederöffnen, Hinweise); vollständige Läufe in Chromium und WebKit in PR #73.
- Aufnahmen mit synthetischem Skript: [Hinweise](import-073-evidence/01-hinweise-synthetisch.png), [Vorspann](import-073-evidence/02-vorspann-synthetisch.png).
- Die drei privaten Originale CALVARIA, GARWINDEL und KADAITCHA wurden ausschließlich lokal importiert und als PDF angesehen. Kein Inhalt daraus ist Teil dieses Repositorys.

## Grenzen

- Zeilen wie „NAME: Text“, die in Fade In einfacher Text sind, bleiben Text und zählen nicht als Take oder Sprechzeit; das Fenster nennt sie.
- Farbe und Ausrichtung eigener CAST-Zeilen werden nicht übernommen.
- Bereits importierte Projekte ändern sich nicht; dafür neu importieren.
- Für CALVARIA und den Vorspann von KADAITCHA lag keine Fade-In-Aufnahme zum Seitenvergleich vor; geprüft wurde gegen die Stilangaben der Datei.
