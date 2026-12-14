# STROMSCRIPT 0.4 DEV

## Web-Version

Die Web-Version bietet die kompakte grüne Studiopalette, Symbolleiste, acht Hörspielformate und unabhängige Dokumentregister. Jedes Register behält Editorzustand einschließlich Undo, Cursor, Zoom und Ansicht. Öffnen und Neu legen ein weiteres Dokument an. Geschlossene Dokumente bleiben über Werkzeuge → Lokale Ablage erreichbar. Tabs lassen sich ziehen. Strg+Tab kann vom Browser reserviert sein, Strg+Alt+Rechts ist die zusätzliche Alternative.

Die bisherige IndexedDB-Einzelablage wird einmalig in eine atomar gespeicherte Mehrdokumentablage übernommen. Der alte Schlüssel bleibt erhalten. Speicherrückmeldungen berücksichtigen nachträgliche Schreibänderungen. Eine Versionsmarke im Schreibvorgang verhindert das unbemerkte Überschreiben durch ein zweites Browserfenster. Bei Konflikten bleibt dessen Text zum Exportieren offen. Beschädigte Ablagen werden erhalten und durch einen getrennten Wiederherstellungsbereich ergänzt. Browserdaten sind weiterhin kein unabhängiges Backup.

Enter und Tab folgen dem Auftrag 0.4. Ein leerer Atmo-Absatz wird direkt zur Rolle. Tab nach geschriebenem Dialog erzeugt einen SFX-Folgeabsatz am Absatzende, Umschalt+Tab einen Rollenabsatz. Der vorhandene Dialog und seine UUID bleiben erhalten. Die alternativen Folgeformate und die Auswahl nach einer Szene besitzen eigene Vorwärts- und Rückwärtszyklen. Markierte Texte werden durch Tab nicht umformatiert. Bestehende Namensvarianten und Rollen-UUIDs bleiben erhalten.

Die Standardansicht ist direkt editierbar und zeigt A4-Seiten, Abstände und abgeleitete Seitennummern. Umbruchmarken und Dialogfortsetzungen sind Editor-Dekorationen, keine zusätzlichen Absätze oder Takes. Die fortlaufende Ansicht verwendet dieselben Textbreiten. Der PDF-Satz verwendet dieselben Profilmaße und Schriftdateien, jedoch einen eigenen Satzalgorithmus. Identische Umbrüche bei jedem komplexen Dokument sind noch kein zugesicherter Vertrag. Zeilen-, Fortsetzungs- und Gruppenumbrüche benötigen weitere Praxistests.

Die Rollenverwaltung enthält manuelle und automatisch erfasste Rollen, Metadaten, globale Umbenennung und direkte Sprecherzuordnung. Casting unterstützt gemeinsame Bewerberidentitäten, mehrere Bewerbungen, private Notizen, Favoriten und finale Auswahl. Koordination entsteht aus der tatsächlichen Zuordnung und speichert vier Statusfelder sowie optionale Fristen, Retakes und Aufgaben ohne Dialogrolle.

Das Titelblatt besitzt einen separaten Gestaltungsdialog mit verschiebbaren Text-/Bildfeldern, numerischen Maßen, Ausrichtung, Schriftgröße und lokaler Vorlage. PNG/JPEG bleiben im privaten Projekt. Es kann im Editor ausgeblendet und für das PDF deaktiviert werden. Das Skript beginnt weiterhin mit Seite 1. Schriftdateien werden nicht in Projekte oder das Repository eingebettet.

Berichte für Szenen, Rollen, Sprecher, Takes, Matrix, Credits, Schauplätze, Atmo, SFX, Musik, Sounddesign und Dialoge werden im Programm angezeigt. CSV, Zwischenablage und ein einfacher textbasierter PDF-Bericht stehen zur Verfügung. Interne Castingnotizen erscheinen dort, in Skript-PDFs und Fountain nicht. CSV-Zeilen behalten Skriptreihenfolge und Szenenbezug. Szenenbereiche stammen aus der aktuellen Schreibansicht.

KADAITCHA verlangt lokal importierte Bohemian Typewriter mit ÄÖÜäöüß. Dateiname allein reicht nicht aus. Schriftmetadaten und Glyphen werden geprüft. Ohne Originaldatei bleibt dieses Profil gesperrt. Hybrid wird nur als Altbestand erhalten, einschließlich zuvor lokal gespeicherter Überschriftenschriften. Es gibt hier keine positive Originalschriftprüfung, weil die Datei nicht vorliegt.

## Windows-Version

Gemeinsame Element-IDs, Palette, Enter-/Tab-Zyklen, Rollenidentitäten und Projektformat gelten auch im Qt-Editor. Desktop bietet verschiebbare Dokumentregister, getrennte Editor-/Undo-Zustände, lokale Wiederherstellung aller geöffneten Dokumente und eine fortlaufende Schreibansicht. Die Statusleiste zeigt Seiten, Szenen, Takes, Wörter und Änderungszustand. Fountain importiert und exportiert die Hörspielsemantik. Erweiterte Web-Projektdaten und unbekannte Wurzelfelder bleiben beim Laden und Speichern erhalten. Ein bereits im Projekt gestaltetes Titelblatt wird im PDF ausgegeben.

Desktop bietet ebenfalls die drei Register Rollen, Casting und Koordination, einen Titelblattgestalter mit verschiebbaren Text-/Bildfeldern und die zwölf Berichtstabellen. Manuelle Rollen und globale Umbenennung verwenden dieselben UUIDs. Die Koordination enthält direkt anklickbare Statusfelder. CSV, Zwischenablage und einfache PDF-Berichte sind vorhanden. Das Titelblatt erscheint als eigene erste physische Seite im Editor und PDF und lässt sich im Editor ausblenden. Die Größenverhältnisse der rechten Seitenleiste bleiben gespeichert. Die native Windows-Aufnahme wurde geprüft: Szenenüberschriften umbrechen vollständig, die separate Seitenzeile bleibt sichtbar.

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

Veröffentlicht ist **0.4 DEV · Build 3**, Quellstand [59ecde8](https://github.com/StromschlagProductions/Stromscript/commit/59ecde83a52190912454314a99e7ae37229028a1). Dokumentation und Nachweise werden anschließend ohne Änderung des veröffentlichten Programmcodes ergänzt. Alle vorherigen Releases bleiben erhalten.

- [Öffentliche Web-Version](https://larseickstaedt.de/Stromscript/)
- [Windows-x64-ZIP](https://github.com/StromschlagProductions/Stromscript/releases/download/v0.4-DEV.3/STROMSCRIPT-v0.4-DEV-Windows-x64.zip) – vollständig entpacken und Stromscript.exe starten.
- [Release mit Prüfsumme, Beispiel-PDF und Aufnahmen](https://github.com/StromschlagProductions/Stromscript/releases/tag/v0.4-DEV.3)
- [Erfolgreicher Web-Lauf 49272818736](https://github.com/StromschlagProductions/Stromscript/actions/runs/49272818736)
- [Erfolgreicher Windows-Lauf 49272824191](https://github.com/StromschlagProductions/Stromscript/actions/runs/49272824191)

| Prüfung | Ergebnis |
| --- | --- |
| Produktionsbuild Web | TypeScript und Vite erfolgreich |
| Browserfälle | 22 in Chromium und 22 in WebKit bestanden, insgesamt 44 |
| Lokaler Abschlusslauf | 12 gezielte Chromium-Fälle und 17 Qt-Prüfungen bestanden |
| Windows | Qt-Test, Start aus dem entpackten ZIP mit bereinigtem PATH und native Aufnahme erfolgreich |
| Öffentliche Web-Seite | HTTP 200, Titel 0.4 DEV, Build-JavaScript `/Stromscript/assets/index-Dk9cFHFo.js` entspricht dem Produktionsbuild |
| Tatsächliches Layout | Arbeitsfläche #E7ECEB, Symbolleiste 42 px, acht reguläre Formate, Dokumentregister und A4-Seite nachgewiesen |
| ZIP nach Download | SHA256 und CRC sämtlicher 33 Dateien korrekt; EXE, Qt-Plattform-Plugin und MSVC-Laufzeit enthalten |
| Windows-Beispiel-PDF | Courier Prime Regular/Bold/Italic eingebettet, Unicode-Zuordnung vorhanden, deutscher Text extrahierbar |

Der Live-Nachweis entstand am **14.12.2026 um 11:14:24 UTC** direkt unter der öffentlichen Adresse. Er prüft zusätzlich die sichtbaren Zugänge zu Titelblatt, Casting und Berichten sowie ein synthetisches Importdokument. Es gab keine JavaScript-Seitenfehler. Ein passender JavaScript-Dateiname verhindert die Verwechslung mit einer alten gecachten Bereitstellung. Die öffentliche Prüfung lief auf dem GitHub-Runner, weil die Cloud-Umgebung den direkten Abruf der eigenen Domain mit HTTP 403 blockiert. Die heruntergeladene Live-Aufnahme und die native Windows-Aufnahme wurden anschließend visuell geprüft.

[Web-Live-Aufnahme](bilder04/Web-Live.png) · [Maschinenlesbarer Live-Nachweis](bilder04/Web-Live.json) · [Native Windows-Aufnahme](bilder04/Desktop-Windows.png)

Alle Vergleichsaufnahmen verwenden ausschließlich synthetische Inhalte aus shared/fixtures/studio-v1.json, 1600 × 1000 Pixel, CALVARIA und 150 %. Die Windows-Szenenliste zeigt vollständige umbrochene Überschriften samt Seitenzeile. Tab und Umschalt+Tab lassen vorhandenen Dialogtext unverändert und legen den jeweiligen Folgeabsatz an.

SHA256 des veröffentlichten Windows-ZIP:

```text
4870686335e5d34856014ac435139f67bd5cebfc2d3841c3019762ac9b0b9fc4
```

Nicht ausgeführt sind reale Druckertests, die vollständige Windows-DPI-Matrix und eine positive Prüfung mit der Originaldatei Bohemian Typewriter. Die genannten offenen Funktionen und Unterschiede bleiben Teil der weiteren Entwicklung. Die automatisierten Prüfungen und Sichtkontrollen ersetzen keine gestalterische Freigabe durch den Hauptanwender.
