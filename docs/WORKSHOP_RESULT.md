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

Persönliche Gestaltungssicht. Castingtextgenerator, weiteres direktes Bearbeiten in der Leiste und I20-Cover sind nicht gebaut. B14/B15/B16 und B17 (Schriftvergleich) bleiben offen. Bestehende Exportnamen und Dateibegleiter werden durch I19 nicht korrigiert. Keine Aussage über die persönliche B08-Abnahme oder reale Google-Anmeldung aus synthetischen Tests. Weiterer Ausbau erst gezielt festlegen; das Zeitbudget wird nicht durch neue Funktionen erweitert.


## Fester Programmstand d660602

[Ausgeklappt](reviews/workshop-d660602/web/01-expanded.png) · [eingeklappt](reviews/workshop-d660602/web/02-collapsed.png) · [vorhandene Rollenverwaltung](reviews/workshop-d660602/web/03-roles.png). Echte synthetische App-Aufnahmen mit Commit in capture.json, [Manifest und Prüfsummen](reviews/workshop-d660602/manifest.json).

17 gezielte Bestands-/I19-Fälle bestanden; zusätzlich vier aktuelle I19-Fälle einschließlich tatsächlichem Tastatureinstieg über den Öffnungsschalter, Koordinationsänderung mit aktualisierter Leistenübersicht und Schließen der schmalen Überlagerung bei Rückkehr zum Schreiben. Build/TypeScript und tatsächliche erste optionale Worker-/PDF-/Schriftnutzung im gebauten Offlinepaket bestanden. Beide lokalen 224-Seiten-Messmatrizen auf dem vollständig geprüften Vorgänger edc983e bei [125 %](reviews/workshop-d660602/performance/web125.md) und [150 %](reviews/workshop-d660602/performance/web150.md) mit laufendem Spielzeitworker, beiden Ansichten, Drive aus/gehaltenem Upload und Mitte/Ende bestehen unveränderte Grenzen.

Die vorherigen eigenen CI-Zwischenläufe 41caf4d/f020d3c wurden durch zwei beauftragte Tastatur-/Kleinfensterkorrekturen ersetzt. Daraus wird keine endgültige Abnahme abgeleitet; maßgeblich sind die Läufe auf edc983e. Keine fremden Messungen beendet. Diese edc983e-Läufe sind vollständig erfolgreich. Anschließend wurde ein enger Zusatzfall abgesichert: Die erste Fokusmodus-Regel verkleinerte den umgebenden Arbeitsrahmen bei offen gespeicherter Leiste auch im Druck um sechs Pixel (Papier/Textmaße blieben gleich). d660602 beschränkt die Regel auf den Bildschirm und stellt dort die vorhandene volle Fokusbreite wieder her. Ein echter UI-Vergleich prüft nun Fokus-Bildschirm und Druck jeweils mit zuvor offener/geschlossener Leiste. Sieben aktuelle I19-/Theme-/Fokus-/Druckfälle einschließlich neuer Aufnahmen bestanden lokal. Vollständige aktuelle Plattformnachweise werden nach Abschluss unten ergänzt.


Bedienung per Tastatur: „Projektbereiche“ aktivieren, dann Pfeil oben/unten oder Home/End für die Bereichsauswahl; Tab führt zu den vorhandenen Bereichsbefehlen. Escape oder „Zurück zum Schreiben“ stellen den Editorfokus wieder her und klappen die Überlagerung in schmalen Fenstern ein. Komplexe Bearbeitung bleibt in der vorhandenen Verwaltung.


Während I19 stieg main von 8fc794e auf dd87a5f ausschließlich durch die B17-Anforderungsdokumentation. B17 samt eigener späterer Diagnosegrenze ist im Katalog erhalten; hier wurde keine Schriftursachenprüfung oder weitere Raster-/Fontänderung begonnen. Der beauftragte unabhängige I19-Abschnitt bleibt begrenzt. Elternbranch PR #10 unverändert 1a75266, keine fremden Programmänderungen übernommen.


## Abschluss im Arbeitsbudget – funktionierende Testfassung, Leistungsabnahme teilweise offen

Programm **d660602dd512b59562cf4dc6b05432a957c34661**, Basis unverändert PR #10 / 1a75266. Quellen und [strukturierte Abschlussdaten](reviews/workshop-d660602/validation.json) sind festgehalten. Der anschließend reine Dokumentationscommit ändert das Programm nicht.

[Windows-Testversion d660602](https://github.com/StromschlagProductions/Stromscript/actions/runs/49832722288/artifacts/17016544134) · [echte Windows-App-Screenshots](https://github.com/StromschlagProductions/Stromscript/actions/runs/49832722288/artifacts/17016509249) · [Web-Aufnahmen](https://github.com/StromschlagProductions/Stromscript/actions/runs/49832722567/artifacts/17017806399). VERSION.txt im eindeutig bezeichneten Werkstattleisten-Artefakt nennt den vollständigen Build-Commit. Artefakte sind zeitlich begrenzt; kein Release. Alle Inhalte synthetisch, keine Betreiber-Anmeldekonfiguration enthalten.

**Web 49832722567 erfolgreich:** 388 Browserfälle bestanden, 106 ausdrücklich bedingt übersprungen; Build/TypeScript, 14 Konfigurations-/Budget-/Profilfälle, vier Renderer-Invarianten, 54 unveränderte Spielzeitfälle, Offlinepaket, neue Aufnahmen, 18-Dokument-Lebensdauer, Eingabe/Undo/Redo während 225-Seiten-PDF sowie Qt-Rückfallprüfung bestanden. Aktuelle Schreibmatrix bei 125/150 %: P95 **27/35 ms**, unveränderte Grenzen eingehalten. Neue Bereichsauswahl erzeugt weder Dokumentdurchlauf noch Serialisierung; Cursor, Text, Scroll und Undo bleiben erhalten. Fokus-Bildschirm und Druck mit offener/geschlossener Leistenpräferenz sind identisch geprüft.

**Windows 49832722288 ist insgesamt nicht grün:** 43 Rust-Dienst-/Dateifälle, zehn echte Datei-/Einrichtungsfälle, Start und UI-Aufnahmen, Schärfediagnose, Schreiben während PDF-Ausgabe und Ressourcenlauf mit 18 großen Dokumenten bestanden. 150-%-Hauptmatrix P95 42 ms. Große-Fenster-Matrix: 50/75/100 % 57/52/44 ms bestanden; **125 % 126 ms und 200 % 128 ms überschreiten P95 120 ms**. Funktionale Eingabe-/Undo-Prüfungen bestanden; die Leistungsgrenze bleibt unverändert. Kein bestandener Vorgängerlauf ersetzt diesen negativen aktuellen Nachweis. Ursache/Robustheit einschließlich möglicher Runnerstreuung ist offen, keine solche Ursache bewiesen. Bestehende automatische Diagnoseaufzeichnungen sind im Tauri-Windows-Diagnoseartefakt erhalten. Keine schnelle ungemessene Programmänderung am Budgetende.

Unabhängiger PDF-Vergleich erfolgreich: 19 A4-Seiten, 2167 Wörter, Schriften sowie Text/Seitenzuordnung identisch, größte Wortverschiebung **0,000 pt**. Keine persönliche GPU-/Schriftbildabnahme daraus abgeleitet.

**Konkrete Restliste:** zuerst Windows-125-/200-%-Überschreitungen kontrolliert reproduzieren und Ursache beheben, ohne Grenzlockerung; Generator für Castingtexte fehlt; Übersichten bewusst auf 20 Rollen begrenzt, vollständige Daten/Detailbearbeitung in der vorhandenen Verwaltung; optionales I20-Cover später. B14/B15/B16/B17 und persönliche Abnahmen bleiben separat offen. Die Leiste ist benutzbar und als Testversion lieferbar; I19 wird wegen der offenen Windows-Leistungsabnahme nicht pauschal erledigt. Kein Merge, keine öffentliche Webänderung.
