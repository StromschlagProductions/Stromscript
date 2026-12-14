# STROMSCRIPT 0.4 DEV

## Web-Arbeitsstand

Die Web-Version erhält die kompakte grüne Studiopalette, Symbolleiste, acht Hörspielformate und unabhängige Dokumentregister. Jedes Register behält Editorzustand einschließlich Undo, Cursor, Zoom und Ansicht. Öffnen und Neu legen ein weiteres Dokument an. Geschlossene Dokumente bleiben über Werkzeuge → Lokale Ablage erreichbar. Tabs lassen sich ziehen. Strg+Tab kann vom Browser reserviert sein, Strg+Alt+Rechts ist die zusätzliche Alternative.

Die bisherige IndexedDB-Einzelablage wird einmalig in eine atomar gespeicherte Mehrdokumentablage übernommen. Der alte Schlüssel bleibt erhalten. Speicherrückmeldungen berücksichtigen nachträgliche Schreibänderungen. Eine Versionsmarke im Schreibvorgang verhindert das unbemerkte Überschreiben durch ein zweites Browserfenster. Bei Konflikten bleibt dessen Text zum Exportieren offen. Beschädigte Ablagen werden erhalten und durch einen getrennten Wiederherstellungsbereich ergänzt. Browserdaten sind weiterhin kein unabhängiges Backup.

Enter und Tab folgen dem Auftrag 0.4. Ein leerer Atmo-Absatz wird direkt zur Rolle. Tab nach geschriebenem Dialog erzeugt einen Folgeabsatz am Absatzende. Der vorhandene Dialog und seine UUID bleiben erhalten. Die alternativen Folgeformate und die Auswahl nach einer Szene besitzen eigene Vorwärts- und Rückwärtszyklen. Markierte Texte werden durch Tab nicht umformatiert. Bestehende Namensvarianten und Rollen-UUIDs bleiben erhalten.

Die Standardansicht ist direkt editierbar und zeigt A4-Seiten, Abstände und abgeleitete Seitennummern. Umbruchmarken und Dialogfortsetzungen sind Editor-Dekorationen, keine zusätzlichen Absätze oder Takes. Die fortlaufende Ansicht verwendet dieselben Textbreiten. Der PDF-Satz verwendet dieselben Profilmaße und Schriftdateien, jedoch einen eigenen Satzalgorithmus. Identische Umbrüche bei jedem komplexen Dokument sind noch kein zugesicherter Vertrag. Zeilen-, Fortsetzungs- und Gruppenumbrüche benötigen weitere Praxistests.

Die Rollenverwaltung enthält manuelle und automatisch erfasste Rollen, Metadaten, globale Umbenennung und direkte Sprecherzuordnung. Casting unterstützt gemeinsame Bewerberidentitäten, mehrere Bewerbungen, private Notizen, Favoriten und finale Auswahl. Koordination entsteht aus der tatsächlichen Zuordnung und speichert vier Statusfelder sowie optionale Fristen, Retakes und Aufgaben ohne Dialogrolle.

Das Titelblatt besitzt einen separaten Gestaltungsdialog mit verschiebbaren Text-/Bildfeldern, numerischen Maßen, Ausrichtung, Schriftgröße und lokaler Vorlage. PNG/JPEG bleiben im privaten Projekt. Es kann im Editor ausgeblendet und für das PDF deaktiviert werden. Das Skript beginnt weiterhin mit Seite 1. Schriftdateien werden nicht in Projekte oder das Repository eingebettet.

Berichte für Szenen, Rollen, Sprecher, Takes, Matrix, Credits, Schauplätze, Atmo, SFX, Musik, Sounddesign und Dialoge werden im Programm angezeigt. CSV, Zwischenablage und ein einfacher textbasierter PDF-Bericht stehen zur Verfügung. Interne Castingnotizen erscheinen dort, in Skript-PDFs und Fountain nicht. CSV-Zeilen behalten Skriptreihenfolge und Szenenbezug. Szenenbereiche stammen aus der aktuellen Schreibansicht.

KADAITCHA verlangt lokal importierte Bohemian Typewriter mit ÄÖÜäöüß. Dateiname allein reicht nicht aus. Schriftmetadaten und Glyphen werden geprüft. Ohne Originaldatei bleibt dieses Profil gesperrt. Hybrid wird nur als Altbestand erhalten, einschließlich zuvor lokal gespeicherter Überschriftenschriften. Es gibt hier keine positive Originalschriftprüfung, weil die Datei nicht vorliegt.

## Desktop-Arbeitsstand

Gemeinsame Element-IDs, Palette, Enter-/Tab-Zyklen, Rollenidentitäten und Projektformat gelten auch im Qt-Editor. Desktop erhält verschiebbare Dokumentregister, getrennte Editor-/Undo-Zustände, lokale Wiederherstellung aller geöffneten Dokumente und eine fortlaufende Schreibansicht. Die Statusleiste zeigt Seiten, Szenen, Takes, Wörter und Änderungszustand. Fountain importiert und exportiert die Hörspielsemantik. Erweiterte Web-Projektdaten und unbekannte Wurzelfelder bleiben beim Laden und Speichern erhalten. Ein bereits im Projekt gestaltetes Titelblatt wird im PDF ausgegeben.

Desktop bietet ebenfalls die drei Register Rollen, Casting und Koordination, einen Titelblattgestalter mit verschiebbaren Text-/Bildfeldern und die zwölf Berichtstabellen. Manuelle Rollen und globale Umbenennung verwenden dieselben UUIDs. Die Koordination enthält direkt anklickbare Statusfelder. CSV, Zwischenablage und einfache PDF-Berichte sind vorhanden. Das Titelblatt erscheint als eigene erste physische Seite im Editor und PDF und lässt sich im Editor ausblenden. Die Größenverhältnisse der rechten Seitenleiste bleiben gespeichert.

Präfixe, Klammern und Fortsetzungskennzeichnungen werden auch in Qt abgeleitet gezeichnet und erzeugen keine Skriptabsätze oder Takes. Automatisch ergänzte Qt-Präfixe stehen hängend im Rand, Web-Präfixe innerhalb der ersten Textzeile. Diese Darstellung benötigt eine gemeinsame gestalterische Feinabstimmung. Formatfarben werden im Projekt gespeichert und von beiden Ausgaben gelesen. KADAITCHA wird ohne tatsächlich verfügbare Bohemian Typewriter zum Schreiben und Exportieren gesperrt.

Die Desktop-Ablage stellt geöffnete Dokumente unabhängig von den regulären Dateien wieder her. Ein Prozess-Lock verhindert gleichzeitige Desktop-Instanzen mit konkurrierenden Ablagen. Beschädigte Ablagen bleiben bei einer Wiederherstellung erhalten.

## Bewusst offen

- XLSX-Ausgabe und spezialisierte mehrspaltige PDF-Berichtsgestaltung. Die vorhandene PDF-Berichtsausgabe ist eine einfache Textliste.
- Prüfung gegen den tatsächlichen Fountain-Parser des Control Room. Der Parser liegt nicht vor. Fountain ist kein verlustfreier Ersatz des Projektformats, insbesondere für UUIDs, Textauszeichnung und Projektdaten.
- Frei importierbare Titelblattschriften, mehrere benannte Vorlagen und fortgeschrittene Bildbearbeitung. Die Titelgestaltung bietet Courier Prime, Serif und Sans Serif sowie eine lokale wiederverwendbare Vorlage.
- Identische komplexe Seitenumbrüche zwischen Browser und PDF, sowie gestalterische Feinabstimmung der beiden Implementierungen.
- Google Drive mit sicherer Anmeldung und Konfliktauflösung. Es existiert keine vorgetäuschte Synchronisation.
- Kalibrierte Spielzeitengine. Das bisherige Modell bleibt intern für Vergleichstests erhalten und verschwindet aus der Hauptstatusleiste. GARWINDEL 68 Seiten / 100 Minuten und CALVARIA 117 Seiten / 132 Minuten sind Referenzwerte für spätere Inhaltskalibrierung, keine Seiten-Minuten-Regel.

## Prüfung und Bereitstellung

Lokaler Produktionsbuild und 22 Chromium-Tests decken den aktuellen Stand ab. Zusätzlich wird der Web-Workflow mit Chromium und WebKit vor Pages-Bereitstellung ausgeführt. Er prüft alte Formate, Migration, konkurrierende Fenster, Register/Undo/Wiederherstellung, Enter/Tab, editierbare Ansichten, Casting, Titelblatt, PDF und Fountain. Vergleichsaufnahmen verwenden ausschließlich synthetische Daten.

Die erste Web-Bereitstellung d7ce4dd erfolgte erfolgreich im [Workflow 49258362500](https://github.com/StromschlagProductions/Stromscript/actions/runs/49258362500) mit 36 Browserfällen. Lokal bestehen 17 Qt-Prüfungen einschließlich der neuen Formular-, Titelblatt- und Berichtstests. Windows wird erst nach erfolgreicher Web-Bereitstellung gebaut. Qt-Test, entpackter Starttest, native 1600 × 1000-Aufnahme, PDF-Schrifteinbettung und SHA256-Kontrolle werden separat ausgeführt. Abschlussnachweise und Links werden nach den Läufen ergänzt. Bestehende Releases bleiben erhalten.
