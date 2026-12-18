# STROMSCRIPT – Reparatur nach Claude-Audit #33, 18.12.2026

## Ziel und Grundlage

Die veröffentlichte gemeinsame Version b995f90f18c0501fddbfafcbd14516e8a39841d2 enthält drei durch Claude reproduzierte Fehler. Vorrang haben sichere Rollen-/Takezuordnungen, einmalige Importnormalisierung und stabile Windows-Textglättung. Diese begrenzte Reparaturrunde geht dem neuen Ollama-/Drive-Font-/Layoutausbau vor. Keine neue Engine oder Architekturmigration.

Maßgeblicher Auditstand: review/claude-audit-20261218, Commit 185e578bb6ca81553c88b0b79e8d66d06712f76a, Draft-PR #33. Bericht: docs/reviews/CLAUDE_GESAMTAUDIT_20261218_RESULT.md; Reproduktionen: docs/reviews/audit-20261218/repro/. Der Audit-PR bleibt ausdrücklich ungemergt. Einzelne geprüfte Reproduktionen gezielt als normale Regressionstests übernehmen, nicht den Auditbranch als Produktbasis integrieren. Die positive unabhängige Prüfung von PDF-Geometrie, Dateiquittungen und Desktopberechtigungen erhalten.

Arbeitsbasis: aktueller integration/browser-display-current einschließlich des aktuellen Menü-/Papier-/A-/B-/Porträtstands. Zuvor den rein prüfbezogenen PR #32 regulär integrieren oder dessen vollständige geprüfte Testdeltas übernehmen. Prüfstand 772aa2580cc01d0159f4543b0a8db49dd58b10d7, Dokumentationskopf feebf053f416b92cd19e14f905963f4fac77c62b. Programmidentität zu b995f90f ist dort dokumentiert. Neue tatsächliche Branchänderungen erneut abgleichen; keine alten Gesamtdateien zurückschreiben. main enthält Anforderungen, nicht pauschal den aktuellen Produktcode.

Eigene Arbeitszweige ab demselben aktuellen Integrationsstand, keine Force-Pushes oder fremden Abbrüche. Produktkorrekturen nur durch die beauftragten Entwickler. Dieser Planungsauftrag startet keine externe Sitzung automatisch.

## Arbeitsteilung

- **Haupt-Codex:** K1 Windowsdarstellung und deren echte Schärfeabnahme, K4 begrenzte Testmodus-Kennzeichnung, Integration und neue gemeinsame Auslieferung.
- **Codex A:** K2 Rollenidentität und K3 einmalige Importnormalisierung einschließlich Speicherung/Undo und Regressionsnachweisen.
- **Codex B:** B25 Dokumenttab-Gestaltung nach aktuellem Anwenderbild, als unabhängiges enges UI-Delta. Keine Skript-Schriftregeln anfassen.

A und B liefern atomare Fachcommits und Berichte an den Haupt-Codex. Nur er qualifiziert und veröffentlicht den Gesamtstand. K1–K3 werden nicht durch noch unfertige kosmetische Arbeit blockiert; fertige B25-Änderung nach Möglichkeit direkt mitnehmen. B23/B24, Bohemian-Drive-Anbindung, Dual Dialog, A4-/Millimeteroptionen und eigentliche Ollama-Integration bleiben separate Folgearbeiten.

## A – K2: Rollenidentität beim Bearbeiten erhalten

Reproduktion a1-role-collision.spec.ts (A1/A1b) am unveränderten b995f90f zunächst rot bestätigen. Zwei verschiedene Rollen-UUIDs mit gleichem sichtbarem Namen und getrennten Sprecherzuordnungen dürfen nach Tippzeichen und anschließendem Löschen oder Entfernen eines bekannten Sprechzusatzes nicht still dieselbe UUID verwenden.

Ursachenpfad session.ts / identityPlugin und roles.ts / assignRole prüfen. Eine Map Name→einzelne UUID darf Mehrdeutigkeit nicht still durch Eintragsreihenfolge auflösen. Vorhandene autoritative Rollenidentität des Absatzes samt richtiger Person-/Castingzuordnung erhalten; vorübergehende Textbearbeitung nicht als dauerhafte neue Zuordnungsentscheidung behandeln. Die Zuordnung neuer wirklich eindeutiger Rollen und vorhandene Vorschläge/Enter-/Tabbedienung bleiben nutzbar. Neue echte Mehrdeutigkeiten nicht automatisch zusammenlegen.

Fälle: zwei identische Labels mit verschiedenen IDs, Groß/Gross bzw. ß→SS, bekannte Sprechzusätze, Undo/Redo, echte bewusste Rollenänderung, neue Rolle, Absatzkopie, Speichern/Neustart und Szenen-/Sprecher-PDF. Keine bestehende Rolle löschen, keine neue Pflichtverwaltung einführen und keine bereits gespeicherten mutmaßlichen Fehlzuordnungen anhand des Labels automatisch „reparieren“. Vorhandene Importquellen/Revisionen bei nötiger Bestandsermittlung erhalten. Ein Patch verhindert neue Schäden; Wiederherstellung schon falscher Zuordnungen darf ohne eindeutigen Nachweis nicht behauptet werden.

## A – K3: Importkorrektur tatsächlich einmalig machen

Reproduktion a2-reimport-normalize.spec.ts am unveränderten Produkt rot bestätigen. Die Herkunft sourceImport allein darf nicht bei jeder Erstaktivierung alle seither neu verfassten Szenen-/Rollenzeilen wieder umschreiben.

Den Übergang einmalig und versioniert gestalten: frischer Import, noch unkorrigierter belegter Altimport und bereits korrigiertes fortgeschriebenes Projekt unterscheiden. Eine gültige abgeschlossene Migrationskennung oder eindeutig abgegrenzte Original-Absatzmenge benutzen. Unbekannte gleichnamige Herkunftsfelder nicht ungeprüft überschreiben oder als gültige neue Kennung deuten. Auch ein Import, dessen ursprünglicher Text bereits groß war, muss als abgearbeitet gelten, damit spätere Autorentexte nicht zur erneuten „Importkorrektur“ werden.

Nachfolgende selbst geschriebene Szenen-/Rollentexte dürfen beim Laden nicht verändert werden. Kein wiederkehrender neuer Undo-Schritt, kein erneut dirty werdendes unverändertes Projekt und keine neue ungefragte Drive-/Dateiübertragung. Originalquelle, unbekannte Felder, UUIDs und Sprecherzuordnung erhalten. Die ursprüngliche gewünschte Großschreibung wirklicher Importtexte bleibt bestehen.

Prüfen: erster Import/Altbestand, spätere neue gemischt geschriebene Szenen und Rollen einschließlich ß, zweimaliges Speichern/Neuladen, neuer Import als eigenes Projekt, Undo/Redo der ursprünglichen Korrektur, Tabwechsel, Datei- und Drive-Quittungen. K2 und K3 zusammen prüfen: Wiederöffnung und kleine Rollenbearbeitung dürfen keine Umhängung erzeugen.

Lieferbericht A: docs/RESULT_20261218_AUDIT33_A.md. Import-/Identitätsfälle in Chromium/WebKit und tatsächlich erzeugte Sprecher-/Skript-PDFs gezielt prüfen; gemeinsame echte Windows-Endprüfung durch Haupt-Codex.

## Haupt-Codex – K1: stabile native Textglättung wiederherstellen

Auditlauf 50237752384 lädt die unveränderte veröffentlichte ZIP, prüft ZIP-/EXE-Hashes und reproduziert den alten B08-Mechanismus auf Windows ohne GPU: Ausgangsabsätze grau, nach Klick nur aktiver Absatz mit LCD-Glättung. Die Basis scheitert an bestehenden Assertions. Variante zoom-statt-transform bleibt im gemessenen Ablauf stabil. Dies ist ein reproduzierter Windowsbefund; die gelegentlich weichere Webzeile auf Anwender-GPU bleibt ein separater Verdacht.

Gemeinsamer Browsereditor bedeutet nicht, dass jede Compositingregel auf Browser und WebView2 zwingend identisch sein muss. Eine begrenzte native CSS-Ausnahme ist zulässig, wenn sie originale Fonts, 12 pt und die gemeinsame Dokument-/PDF-Geometrie erhält. Keinen GDI-/Qt-Zeichendienst zurückbringen.

Die dokumentierten kleinen Kandidaten gezielt vergleichen: native will-change:auto bzw. native transform:none mit CSS zoom. Keinen Kandidaten allein aufgrund eines alten Screenshots übernehmen. Effektive Regeln und echte sichtbare Glyphen am neuen Paket messen; aktuelle Fonts und text-rendering-Einstellung erhalten, soweit nicht belegbar anders nötig. Die Browserregel nicht ungeprüft gleichsetzen: frühere Browsermessungen ohne Ebene überschritten die Schreibgrenzen. Keine künstliche Schriftform-/Größenänderung.

Verbindlicher Windows-Nachweis: sichtbare ursprüngliche Glyphen vor erstem Klick, nach Cursor-/Absatz-/Tabwechseln und Rückkehr. Bestehende tauri-sharpness.spec.ts-Kriterien mit STROM_SHARP_ASSERT in der geeigneten Windows-Prüfumgebung aktiv qualifizieren. Nicht nur das Diagnoseprotokoll erfolgreich ausführen. Anti-Aliasing-Metrik, sichtbarer Ausschnitt, echte Textposition und Bildherkunft gemeinsam ausweisen; kein universelles LCD-Versprechen für beliebige Hardware aus einem softwaregerenderten Runner ableiten.

Danach originale Schreibbudgets, Zoomanker einschließlich späten Layoutantworten, alle angebotenen Zoomstufen mit Schwerpunkt 125/150 %, tatsächliche DOM-/PDF-Geometrie, Fortsetzungsrollen und Titelblatt am endgültigen Paket nachweisen. Grenzwerte nicht ändern. Falls ein Kandidat Schärfe verbessert, aber Maße/Tempo verschlechtert, gilt er nicht als fertige Reparatur.

## Haupt-Codex – K4 und Liefernachweis

K4 ist ein kleiner Härtungspunkt, kein im Audit bestätigter externer Angriff. Bestehenden durch STROMSCRIPT_TEST_DIALOGS aktivierten Testmodus mindestens deutlich im Fenstertitel/Status kennzeichnen, ohne normale Produktdaten oder Zugangsdateien offenzulegen. Im Normalstart kein Hinweis, keine veränderte Datei-/OAuth-Ablage. Tatsächlicher normaler Windows-Dateidialog bleibt unabhängig zu prüfen; testgesteuerte Dialoge nicht als reale Handbedienung ausgeben.

Keine neue Installer-/Testproduktlinie als Voraussetzung dieser kleinen Korrektur. Native Dienste, CSP/Berechtigungen und das tatsächliche Auslieferpaket erhalten. Im Abschlussmanifest nach Möglichkeit zusätzlich den gültigen Qualifikations-/Veröffentlichungslauf ausweisen; Erzeugerlauf und späterer Abnahmelauf nicht vermischen.

## B – B25: Dokumenttabs nach bestätigter Vorgabe

Die neuen Anwenderbilder vom 18.12.2026 zeigen die Dokumenttabs und als Farbreferenz die goldbeige Statusschrift „Speicherziel“. Diese private Bildreferenz nicht öffentlich hochladen. Der Anwender verlangt:
- Aktive Dokumenttabs haben **denselben flachen Hintergrund wie inaktive**, keinen aktiven Hintergrundverlauf oder hellen Auswahlfleck.
- Aktiver Dokumenttitel weiterhin fett; Schriftfarbe der vorhandene **goldbeige Akzentton aus der Statusanzeige**. Vorhandenen tatsächlichen Farbwert/Design-Token wiederverwenden, nicht neu erraten.
- Das eigene Schließen-X des aktiven Tabs bekommt **dieselbe Akzentfarbe**, damit Titel und X als zusammengehörig erkennbar sind. Inaktive Tabs einschließlich X bleiben neutral.
- Titel und X sind getrennte Buttons: Gruppenzuordnung anhand des aktiven Dokuments zuverlässig halten, bei Tabwechsel/Schließen/Umordnen/Neuladen aktualisieren. Schließen eines inaktiven Tabs darf ihn nicht erst aktivieren.
- Nur Dokumenttabs ändern, nicht automatisch Navigation, Menüauswahl oder Szenenliste auf goldene Hintergründe umstellen. Bestehende Maße, Kürzel, Trennlinien, Scroll-/Dragbedienung und sichtbaren Tastaturfokus erhalten. Hover darf den aktiven Tab nicht wieder in einen abweichenden Auswahlverlauf verwandeln.

Schwerpunkt im vorhandenen Shell-/Tab-Theme, keine allgemeine Skript-Compositingregel anfassen. Kurze echte visuelle Prüfung in Web und Windows, mehrere Tabs und schmale Ansicht; vorhandene Tab-/Schließverträge verwenden. Kein neues langes Testsystem für diese kleine reversible Farbänderung. Lieferbericht B: docs/RESULT_20261218_TAB_ACCENT.md.

## Gemeinsamer Abschluss und Veröffentlichung

Zuerst tatsächliche rote Gegenproben der bestätigten Auditfehler sichern. Neue Regressionstests müssen korrektes Verhalten verlangen und am alten Produkt scheitern, danach am Patch bestehen. Readme-/Importpfade der Auditbeispiele beim gezielten Übernehmen prüfen; nicht den Draft-PR mergen.

Haupt-Codex integriert A und fertige B-Deltas zeilenbezogen und führt die erforderliche gemeinsame Qualifikation am eingefrorenen Endstand aus. Daten-/Speicherkorrekturen, native Schärfe, ursprüngliche Leistung und reale PDFs am selben Produkt gemeinsam erhalten. Keine ungültigen oder nur teilweise durchgelaufenen Prüfungen als Gesamterfolg ausgeben.

Wegen Produktänderungen eine **neue** eindeutig bezeichnete portable Windows-DEV-ZIP und entsprechende Webfassung regulär veröffentlichen. Kein Installer, keine alten Release-Dateien oder Tags überschreiben. Download/Hashes/Entpackbarkeit und ausgelieferte Webkennung prüfen; vorhandene Nutzerablagen und kompatiblen Rückweg erhalten. Ein Windowslink und ein Weblink im Abschluss. B995 bleibt als historischer Stand verfügbar, wird nicht nachträglich als repariert bezeichnet.

Bericht docs/RESULT_20261218_AUDIT33_GESAMT.md und aktueller BACKLOG: K1/K2/K3 einzeln mit Auslöser, tatsächlicher Ursache, Patchcommit und Nachweis schließen; K4 getrennt; B25 nur bei tatsächlicher Integration als umgesetzt markieren. V1–V4 aus Claude-Audit nicht als bestätigte Fehler oder bereits behoben ausgeben. Für Web-B08 auf GPU, Browserpersistenz, Kaltstart und Langzeitverbrauch klare verbleibende Prüfgrenzen nennen. Keine private Datensammlung oder erneute breite Modell-/Renderforschung in diesen Reparaturauftrag ziehen.
